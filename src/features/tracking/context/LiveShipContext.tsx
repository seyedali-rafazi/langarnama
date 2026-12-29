import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { fetchShips, getWebSocketUrl } from "../../../shared/services/api";
import { BASE_SHIPS } from "../../vessels/data/shipFleet";
import type { Ship } from "../../vessels/types/Ship";
import { useShipsQuery } from "../hooks/useShipsQuery";
import {
  AIS_FILTER_MESSAGE_TYPES,
  DEFAULT_AIS_BOUNDING_BOXES,
  parseAisStreamMessage,
  type BoundingBox,
} from "../services/aisParser";
import {
  advanceShipSim,
  buildWakePath,
  getVoyageProgress,
  initShipSim,
  type ShipSimState,
  type VoyageProgress,
} from "../services/shipMovement";

type WakePoint = [number, number];
type Listener = () => void;
export type StreamState = "connected" | "connecting" | "simulated" | "error";

export interface ViewportBounds {
  lamin: number;
  lomin: number;
  lamax: number;
  lomax: number;
}

const BATCH_NOTIFY_INTERVAL_MS = 350;
const MAX_FLEET_CAPACITY = 25000;
const STALE_VESSEL_TIMEOUT_MS = 3 * 60 * 60 * 1000; // 3 hours

/**
 * Referentially stable engine API — never triggers consumer re-renders when
 * stream message counts or vessel positions tick.
 */
interface LiveShipEngineValue {
  getShipById: (id: string) => Ship | null;
  getWakePath: (id: string) => WakePoint[];
  getVoyage: (id: string) => VoyageProgress | null;
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => Ship[];
  setViewportBounds: (bounds: ViewportBounds) => void;
}

/**
 * Reactive stream status metadata — only subscribe to this in UI that displays
 * connection state or message counts (e.g. ShipLegend).
 */
interface LiveShipStatusValue {
  isLoadingBackendShips: boolean;
  streamState: StreamState;
  liveMessageCount: number;
  isLiveStream: boolean;
}

const LiveShipEngineContext = createContext<LiveShipEngineValue | null>(null);
const LiveShipStatusContext = createContext<LiveShipStatusValue | null>(null);

export function LiveShipProvider({
  children,
  active = true,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  const { data: shipResponse, isLoading: isLoadingBackendShips } = useShipsQuery();
  const [streamState, setStreamState] = useState<StreamState>("connecting");
  const [liveMessageCount, setLiveMessageCount] = useState<number>(0);

  const listenersRef = useRef<Set<Listener>>(new Set());
  const simStatesRef = useRef<Map<string, ShipSimState>>(new Map());
  const routesRef = useRef<Map<string, [number, number][]>>(new Map());
  const liveFleetMapRef = useRef<Map<string, Ship>>(new Map());
  const baseFleetMapRef = useRef<Map<string, Ship>>(new Map());
  const shipsRef = useRef<Ship[]>([]);
  const messageCounterRef = useRef<number>(0);
  const dirtyRef = useRef<boolean>(false);
  const throttleTimerRef = useRef<number | null>(null);

  const backendWsRef = useRef<WebSocket | null>(null);
  const aisWsRef = useRef<WebSocket | null>(null);
  const viewportBoundsRef = useRef<ViewportBounds | null>(null);
  const viewportFetchAbortRef = useRef<AbortController | null>(null);

  if (baseFleetMapRef.current.size === 0) {
    const simMap = new Map<string, ShipSimState>();
    const routeMap = new Map<string, [number, number][]>();

    BASE_SHIPS.forEach((item) => {
      const sim = initShipSim(item);
      simMap.set(item.id, sim);
      routeMap.set(item.id, item.path || []);
      baseFleetMapRef.current.set(item.id, {
        ...item,
        lat: sim.lat,
        lon: sim.lon,
        heading_deg: sim.heading_deg,
      });
    });

    simStatesRef.current = simMap;
    routesRef.current = routeMap;
    shipsRef.current = Array.from(baseFleetMapRef.current.values());
  }

  const activeRef = useRef(active);
  activeRef.current = active;

  const subscribe = useCallback((listener: Listener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const getSnapshot = useCallback(() => shipsRef.current, []);

  const notify = useCallback(() => {
    listenersRef.current.forEach((listener) => listener());
  }, []);

  const rebuildCombinedSnapshot = useCallback(() => {
    const mergedList: Ship[] = [];
    const seenIds = new Set<string>();
    const seenMmsi = new Set<string>();

    for (const liveShip of liveFleetMapRef.current.values()) {
      mergedList.push(liveShip);
      seenIds.add(liveShip.id);
      if (liveShip.mmsi) seenMmsi.add(liveShip.mmsi);
    }

    for (const baseShip of baseFleetMapRef.current.values()) {
      if (!seenIds.has(baseShip.id) && !seenMmsi.has(baseShip.mmsi)) {
        mergedList.push(baseShip);
      }
    }

    shipsRef.current = mergedList;
    notify();
  }, [notify]);

  const scheduleBatchedNotify = useCallback(() => {
    dirtyRef.current = true;
    if (throttleTimerRef.current !== null) return;

    throttleTimerRef.current = window.setTimeout(() => {
      throttleTimerRef.current = null;
      if (dirtyRef.current) {
        dirtyRef.current = false;
        rebuildCombinedSnapshot();
      }
    }, BATCH_NOTIFY_INTERVAL_MS);
  }, [rebuildCombinedSnapshot]);

  const pruneStaleVessels = useCallback(() => {
    if (liveFleetMapRef.current.size > MAX_FLEET_CAPACITY) {
      const now = Date.now();
      for (const [id, ship] of liveFleetMapRef.current.entries()) {
        const updateTime = new Date(ship.lastUpdate).getTime();
        if (now - updateTime > STALE_VESSEL_TIMEOUT_MS) {
          liveFleetMapRef.current.delete(id);
        }
      }
    }
  }, []);

  // Always clean up shared throttle timer & pending viewport fetches on unmount
  useEffect(() => {
    return () => {
      if (throttleTimerRef.current !== null) {
        window.clearTimeout(throttleTimerRef.current);
        throttleTimerRef.current = null;
      }
      if (viewportFetchAbortRef.current) {
        viewportFetchAbortRef.current.abort();
        viewportFetchAbortRef.current = null;
      }
    };
  }, []);

  // Synchronize vessels from backend REST API response
  useEffect(() => {
    if (!shipResponse?.ships || shipResponse.ships.length === 0) return;
    const backendShips = shipResponse.ships;
    const hasLiveFromBackend = backendShips.some((s) => s.is_live);

    if (hasLiveFromBackend) {
      setStreamState("connected");
      for (const item of backendShips) {
        if (item.is_live) {
          liveFleetMapRef.current.set(item.id, item);
        } else {
          baseFleetMapRef.current.set(item.id, item);
        }
      }
      scheduleBatchedNotify();
    }
  }, [shipResponse, scheduleBatchedNotify]);

  // 1. Backend WebSocket Connection (`/api/v1/ws/live`)
  useEffect(() => {
    let isCleanedUp = false;
    let fallbackToDirect = false;
    let reconnectTimer: number | null = null;

    const connectBackendWs = () => {
      try {
        const ws = new WebSocket(getWebSocketUrl());
        backendWsRef.current = ws;

        ws.onopen = () => {
          if (isCleanedUp) {
            ws.close();
            return;
          }
          setStreamState("connected");
          if (viewportBoundsRef.current) {
            ws.send(JSON.stringify(viewportBoundsRef.current));
          }
        };

        ws.onmessage = (e) => {
          if (isCleanedUp) return;
          try {
            const data = JSON.parse(e.data);
            if (data?.ships && Array.isArray(data.ships)) {
              messageCounterRef.current += data.ships.length;
              setLiveMessageCount(messageCounterRef.current);
              setStreamState("connected");

              for (const ship of data.ships) {
                if (ship.is_live) {
                  liveFleetMapRef.current.set(ship.id, ship);
                }
              }
              pruneStaleVessels();
              scheduleBatchedNotify();
            }
          } catch {
            // Ignore malformed messages
          }
        };

        ws.onerror = () => {
          fallbackToDirect = true;
        };

        ws.onclose = () => {
          if (!isCleanedUp && !fallbackToDirect) {
            reconnectTimer = window.setTimeout(connectBackendWs, 5000);
          }
        };
      } catch {
        fallbackToDirect = true;
      }
    };

    connectBackendWs();

    return () => {
      isCleanedUp = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (backendWsRef.current) {
        backendWsRef.current.onclose = null;
        backendWsRef.current.onerror = null;
        backendWsRef.current.close();
        backendWsRef.current = null;
      }
    };
  }, [pruneStaleVessels, scheduleBatchedNotify]);

  // 2. Direct Browser AISStream WebSocket Connection
  useEffect(() => {
    const aisApiKey = import.meta.env.VITE_AISSTREAM_API_KEY;
    if (!aisApiKey) return;

    let reconnectTimeout: number | null = null;
    let isCleanedUp = false;

    const connectAisStream = () => {
      if (isCleanedUp) return;

      try {
        const ws = new WebSocket("wss://stream.aisstream.io/v0/stream");
        aisWsRef.current = ws;

        ws.onopen = () => {
          if (isCleanedUp) {
            ws.close();
            return;
          }
          setStreamState("connected");

          const boundingBoxes: BoundingBox[] = [...DEFAULT_AIS_BOUNDING_BOXES];
          if (viewportBoundsRef.current) {
            const vb = viewportBoundsRef.current;
            boundingBoxes.unshift([
              [vb.lamin, vb.lomin],
              [vb.lamax, vb.lomax],
            ]);
          }

          ws.send(
            JSON.stringify({
              APIKey: aisApiKey,
              BoundingBoxes: boundingBoxes,
              FilterMessageTypes: AIS_FILTER_MESSAGE_TYPES,
            })
          );
        };

        ws.onmessage = (event) => {
          if (isCleanedUp) return;
          try {
            const data = JSON.parse(event.data);
            if (data.MessageType === "SubscriptionConfirmation") {
              setStreamState("connected");
              return;
            }

            messageCounterRef.current += 1;
            if (messageCounterRef.current % 10 === 0) {
              setLiveMessageCount(messageCounterRef.current);
            }

            const parsed = parseAisStreamMessage(data, (id) =>
              liveFleetMapRef.current.get(id)
            );
            if (parsed) {
              liveFleetMapRef.current.set(parsed.shipId, parsed.ship);
              pruneStaleVessels();
              scheduleBatchedNotify();
            }
          } catch {
            // Ignore malformed messages
          }
        };

        ws.onerror = () => {
          // Keep current state
        };

        ws.onclose = () => {
          if (!isCleanedUp) {
            reconnectTimeout = window.setTimeout(connectAisStream, 4000);
          }
        };
      } catch {
        if (!isCleanedUp) {
          reconnectTimeout = window.setTimeout(connectAisStream, 6000);
        }
      }
    };

    connectAisStream();

    return () => {
      isCleanedUp = true;
      if (reconnectTimeout !== null) window.clearTimeout(reconnectTimeout);
      if (aisWsRef.current) {
        aisWsRef.current.onclose = null;
        aisWsRef.current.onerror = null;
        aisWsRef.current.close();
        aisWsRef.current = null;
      }
    };
  }, [pruneStaleVessels, scheduleBatchedNotify]);

  // Synchronize viewport bounds to fetch vessels in the active viewing area
  const setViewportBounds = useCallback(
    (bounds: ViewportBounds) => {
      viewportBoundsRef.current = bounds;

      if (backendWsRef.current?.readyState === WebSocket.OPEN) {
        backendWsRef.current.send(JSON.stringify(bounds));
      }

      if (viewportFetchAbortRef.current) {
        viewportFetchAbortRef.current.abort();
      }
      const abortCtrl = new AbortController();
      viewportFetchAbortRef.current = abortCtrl;

      fetchShips(bounds, abortCtrl.signal)
        .then((res) => {
          if (res?.ships && Array.isArray(res.ships)) {
            for (const item of res.ships) {
              if (item.is_live) {
                liveFleetMapRef.current.set(item.id, item);
              }
            }
            scheduleBatchedNotify();
          }
        })
        .catch(() => {
          // Ignore aborted requests
        });
    },
    [scheduleBatchedNotify]
  );

  // Simulation tick loop for baseline ships (2.5 FPS / 400ms, paused when map inactive)
  useEffect(() => {
    if (!active) return;

    let timerId: number | null = null;
    let lastTime = performance.now();
    const TICK_INTERVAL_MS = 400;
    const TIME_SCALE = 30;

    const tick = () => {
      if (!activeRef.current) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.5);
      lastTime = now;

      for (const [id, item] of baseFleetMapRef.current.entries()) {
        const route = routesRef.current.get(id) ?? item.path ?? [];
        if (route.length < 2) continue;

        const currentSim = simStatesRef.current.get(id) ?? initShipSim(item);
        const nextSim = advanceShipSim(
          currentSim,
          route,
          item.speed_kts,
          delta * TIME_SCALE
        );
        simStatesRef.current.set(id, nextSim);
        baseFleetMapRef.current.set(id, {
          ...item,
          lat: nextSim.lat,
          lon: nextSim.lon,
          heading_deg: nextSim.heading_deg,
        });
      }

      scheduleBatchedNotify();
      timerId = window.setTimeout(tick, TICK_INTERVAL_MS);
    };

    timerId = window.setTimeout(tick, TICK_INTERVAL_MS);

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [active, scheduleBatchedNotify]);

  const getShipById = useCallback((id: string) => {
    const live = liveFleetMapRef.current.get(id);
    if (live) return live;
    const base = baseFleetMapRef.current.get(id);
    if (base) return base;
    return shipsRef.current.find((item) => item.id === id || item.mmsi === id) || null;
  }, []);

  const getWakePath = useCallback((id: string): WakePoint[] => {
    const live = liveFleetMapRef.current.get(id);
    if (live) {
      return (live.path as WakePoint[]) || [];
    }
    const base = baseFleetMapRef.current.get(id);
    if (!base) return [];
    return buildWakePath(base, simStatesRef.current.get(id));
  }, []);

  const getVoyage = useCallback((id: string): VoyageProgress | null => {
    const base = baseFleetMapRef.current.get(id);
    if (!base) return null;
    return getVoyageProgress(base, simStatesRef.current.get(id));
  }, []);

  const engineValue = useMemo<LiveShipEngineValue>(
    () => ({
      getShipById,
      getWakePath,
      getVoyage,
      subscribe,
      getSnapshot,
      setViewportBounds,
    }),
    [getShipById, getWakePath, getVoyage, subscribe, getSnapshot, setViewportBounds]
  );

  const isLiveStream =
    streamState === "connected" || liveFleetMapRef.current.size > 0;

  const statusValue = useMemo<LiveShipStatusValue>(
    () => ({
      isLoadingBackendShips,
      streamState,
      liveMessageCount,
      isLiveStream,
    }),
    [isLoadingBackendShips, streamState, liveMessageCount, isLiveStream]
  );

  return (
    <LiveShipEngineContext.Provider value={engineValue}>
      <LiveShipStatusContext.Provider value={statusValue}>
        {children}
      </LiveShipStatusContext.Provider>
    </LiveShipEngineContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLiveShipSnapshot(): Ship[] {
  const context = useContext(LiveShipEngineContext);
  if (!context) {
    throw new Error("useLiveShipSnapshot must be used within LiveShipProvider");
  }
  return useSyncExternalStore(
    context.subscribe,
    context.getSnapshot,
    context.getSnapshot
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLiveShipEngine(): LiveShipEngineValue {
  const context = useContext(LiveShipEngineContext);
  if (!context) {
    throw new Error("useLiveShipEngine must be used within LiveShipProvider");
  }
  return context;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLiveShipStatus(): LiveShipStatusValue {
  const context = useContext(LiveShipStatusContext);
  if (!context) {
    throw new Error("useLiveShipStatus must be used within LiveShipProvider");
  }
  return context;
}
