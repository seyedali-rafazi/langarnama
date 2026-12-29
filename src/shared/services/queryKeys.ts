import type { ShipFilterParams } from "./api";

export const queryKeys = {
  ships: {
    all: ["ships"] as const,
    list: (params?: ShipFilterParams) => ["ships", "list", params ?? {}] as const,
    detail: (shipId: string) => ["ships", "detail", shipId] as const,
    track: (shipId: string) => ["ships", "track", shipId] as const,
  },
  ports: {
    all: ["ports"] as const,
    list: () => ["ports", "list"] as const,
  },
  stations: {
    all: ["stations"] as const,
    list: () => ["stations", "list"] as const,
  },
};
