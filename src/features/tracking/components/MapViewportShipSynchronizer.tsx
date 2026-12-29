import { useEffect, useRef } from "react";
import { useMap } from "react-map-gl/maplibre";
import { useLiveShipEngine } from "../context/LiveShipContext";

/**
 * Automatically detects the user's active viewport on map pan/zoom and pushes
 * the bounding box to LiveShipContext to fetch/stream vessels in view.
 */
export default function MapViewportShipSynchronizer() {
  const { current: mapRef } = useMap();
  const { setViewportBounds } = useLiveShipEngine();
  const lastBoundsStrRef = useRef<string>("");

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;

    const syncBounds = () => {
      try {
        const bounds = map.getBounds();
        if (!bounds) return;

        const lamin = Math.max(-90, bounds.getSouth());
        const lomin = Math.max(-180, bounds.getWest());
        const lamax = Math.min(90, bounds.getNorth());
        const lomax = Math.min(180, bounds.getEast());

        const boundsKey = `${lamin.toFixed(3)},${lomin.toFixed(3)},${lamax.toFixed(3)},${lomax.toFixed(3)}`;
        if (boundsKey === lastBoundsStrRef.current) return;
        lastBoundsStrRef.current = boundsKey;

        setViewportBounds({ lamin, lomin, lamax, lomax });
      } catch {
        // Ignore errors during map initialization
      }
    };

    if (map.isStyleLoaded()) {
      syncBounds();
    } else {
      map.once("load", syncBounds);
      map.once("idle", syncBounds);
    }

    map.on("moveend", syncBounds);

    return () => {
      map.off("moveend", syncBounds);
      map.off("load", syncBounds);
      map.off("idle", syncBounds);
    };
  }, [mapRef, setViewportBounds]);

  return null;
}
