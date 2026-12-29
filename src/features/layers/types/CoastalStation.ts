export interface CoastalStation {
  id: string;
  name: string;
  type: "VTS" | "AIS" | "Lighthouse" | "Radar";
  frequency: string;
  lat: number;
  lon: number;
  range_nm: number;
  operator: string;
  status: string;
}
