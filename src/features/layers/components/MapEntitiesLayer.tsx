import type { Layer } from "@deck.gl/core";
import { useCallback, useMemo } from "react";
import { useAppSelector } from "../../../app/store/hooks";
import DeckGLOverlay from "../../map/components/DeckGLOverlay";
import { isDrawToolActive, useMapTool } from "../../map/context/MapToolContext";
import { useStableMapCursor } from "../../map/hooks/useStableMapCursor";
import {
  useLiveShipEngine,
  useLiveShipSnapshot,
} from "../../tracking/context/LiveShipContext";
import { useWakes } from "../../tracking/context/WakesContext";
import type { Ship } from "../../vessels/types/Ship";
import { useMapLayers } from "../context/MapLayersContext";
import { createPortLayer } from "../deckgl/createPortLayer";
import { createShipIconLayer } from "../deckgl/createShipLayer";
import { createStationLayer } from "../deckgl/createStationLayer";
import { createWakePathLayer } from "../deckgl/createWakePathLayer";
import type { CoastalStation } from "../types/CoastalStation";
import type { Port } from "../types/Port";

export default function MapEntitiesLayer() {
  const { isItemVisible, isShipVisible, selectEntity, ports, stations } =
    useMapLayers();
  const { wakes } = useWakes();
  const liveShips = useLiveShipSnapshot();
  const { getShipById, getWakePath } = useLiveShipEngine();
  const handleHover = useStableMapCursor("map-entities");
  const { shipSize, showShipLabels, mapStyleId } = useAppSelector(
    (state) => state.settings
  );
  const { activeTool } = useMapTool();
  const pickable = !isDrawToolActive(activeTool);

  const visibleShips = useMemo(
    () => liveShips.filter((s) => isShipVisible(s)),
    [liveShips, isShipVisible]
  );

  const visiblePorts = useMemo(
    () => ports.filter((p) => isItemVisible("ports", p.id)),
    [ports, isItemVisible]
  );

  const visibleStations = useMemo(
    () => stations.filter((s) => isItemVisible("stations", s.id)),
    [stations, isItemVisible]
  );

  const handleShipClick = useCallback(
    (ship: Ship) => selectEntity("ships", ship.id),
    [selectEntity]
  );

  const handlePortClick = useCallback(
    (port: Port) => selectEntity("ports", port.id),
    [selectEntity]
  );

  const handleStationClick = useCallback(
    (station: CoastalStation) => selectEntity("stations", station.id),
    [selectEntity]
  );

  const visibleWakes = useMemo(
    () => wakes.filter((w) => w.visible),
    [wakes]
  );

  const portLayer = useMemo(() => {
    if (visiblePorts.length === 0) return null;
    return createPortLayer(visiblePorts, {
      onPortClick: handlePortClick,
      onPortHover: handleHover,
      pickable,
    });
  }, [visiblePorts, handlePortClick, handleHover, pickable]);

  const stationLayer = useMemo(() => {
    if (visibleStations.length === 0) return null;
    return createStationLayer(visibleStations, {
      onStationClick: handleStationClick,
      onStationHover: handleHover,
      pickable,
    });
  }, [visibleStations, handleStationClick, handleHover, pickable]);

  const layers = useMemo(() => {
    const result: Layer[] = [];

    for (const wake of visibleWakes) {
      const ship = getShipById(wake.shipId);
      if (ship) {
        const wakeLayers = createWakePathLayer(ship, getWakePath(wake.shipId));
        if (wakeLayers) result.push(...wakeLayers);
      }
    }

    if (portLayer) {
      result.push(portLayer);
    }

    if (stationLayer) {
      result.push(stationLayer);
    }

    if (visibleShips.length > 0) {
      result.push(
        ...createShipIconLayer(visibleShips, {
          onShipClick: handleShipClick,
          onShipHover: handleHover,
          iconSize: shipSize,
          showLabels: showShipLabels,
          pickable,
          layerKey: mapStyleId,
        })
      );
    }

    return result;
  }, [
    visibleWakes,
    getShipById,
    getWakePath,
    portLayer,
    stationLayer,
    visibleShips,
    handleShipClick,
    handleHover,
    shipSize,
    showShipLabels,
    pickable,
    mapStyleId,
  ]);

  return <DeckGLOverlay key={mapStyleId} layers={layers} />;
}
