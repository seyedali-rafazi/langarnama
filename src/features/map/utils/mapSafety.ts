import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";

export function isMapAlive(
  map: MapLibreMap | undefined | null
): map is MapLibreMap {
  return Boolean(map && !(map as { _removed?: boolean })._removed);
}

export function getGeoJsonSource(
  map: MapLibreMap,
  sourceId: string
): GeoJSONSource | undefined {
  const source = map.getSource(sourceId);
  if (source && "setData" in source) {
    return source as GeoJSONSource;
  }
  return undefined;
}
