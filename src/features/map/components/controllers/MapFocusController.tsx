import { useEffect, useRef } from "react";
import { useMap } from "react-map-gl/maplibre";
import { useMapLayers } from "../../../layers/context/MapLayersContext";
import { useLiveShipEngine } from "../../../tracking/context/LiveShipContext";
import { isMapAlive } from "../../utils/mapSafety";

const FOCUS_ZOOM = 7;

export default function MapFocusController() {
  const { current: mapRef } = useMap();
  const { focusRequest, getEntityData } = useMapLayers();
  const { getShipById } = useLiveShipEngine();
  const lastNonceRef = useRef(0);

  useEffect(() => {
    if (!focusRequest || focusRequest.nonce === lastNonceRef.current) return;

    const map = mapRef?.getMap();
    if (!isMapAlive(map)) return;

    let coords: { lon: number; lat: number } | null = null;
    if (focusRequest.category === "ships") {
      const ship =
        getShipById(focusRequest.id) ??
        getEntityData("ships", focusRequest.id);
      if (ship) coords = { lon: ship.lon, lat: ship.lat };
    } else {
      const entity = getEntityData(focusRequest.category, focusRequest.id);
      if (entity && "lat" in entity && "lon" in entity) {
        coords = { lon: entity.lon, lat: entity.lat };
      }
    }

    if (!coords) return;

    lastNonceRef.current = focusRequest.nonce;
    map.flyTo({
      center: [coords.lon, coords.lat],
      zoom: Math.max(map.getZoom(), FOCUS_ZOOM),
      duration: 1600,
      essential: true,
    });
  }, [focusRequest, mapRef, getShipById, getEntityData]);

  return null;
}
