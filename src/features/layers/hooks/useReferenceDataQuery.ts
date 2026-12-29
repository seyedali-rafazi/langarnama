import { useQuery } from "@tanstack/react-query";
import {
  fetchPorts,
  fetchStations,
  type PortListResponse,
  type StationListResponse,
} from "../../../shared/services/api";
import { queryKeys } from "../../../shared/services/queryKeys";
import portData from "../data/iran_ports.json";
import stationData from "../data/iran_coastal_stations.json";
import type { CoastalStation } from "../types/CoastalStation";
import type { Port } from "../types/Port";

export const BASE_PORTS = portData as Port[];
export const BASE_STATIONS = stationData as CoastalStation[];

export const BASELINE_PORTS_RESPONSE: PortListResponse = {
  total: BASE_PORTS.length,
  ports: BASE_PORTS,
};

export const BASELINE_STATIONS_RESPONSE: StationListResponse = {
  total: BASE_STATIONS.length,
  stations: BASE_STATIONS,
};

export function usePortsQuery() {
  return useQuery<PortListResponse>({
    queryKey: queryKeys.ports.list(),
    queryFn: async ({ signal }) => {
      try {
        return await fetchPorts(signal);
      } catch {
        return BASELINE_PORTS_RESPONSE;
      }
    },
    placeholderData: BASELINE_PORTS_RESPONSE,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

export function useStationsQuery() {
  return useQuery<StationListResponse>({
    queryKey: queryKeys.stations.list(),
    queryFn: async ({ signal }) => {
      try {
        return await fetchStations(signal);
      } catch {
        return BASELINE_STATIONS_RESPONSE;
      }
    },
    placeholderData: BASELINE_STATIONS_RESPONSE,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
