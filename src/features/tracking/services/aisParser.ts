import type { Ship, ShipType } from "../../vessels/types/Ship";

export type BoundingBox = [[number, number], [number, number]];

export const DEFAULT_AIS_BOUNDING_BOXES: readonly BoundingBox[] = [
  [
    [22.0, 48.0],
    [32.0, 62.0],
  ], // Persian Gulf & Oman Sea
  [
    [36.0, 48.0],
    [42.0, 55.0],
  ], // Caspian Sea
  [
    [-90.0, -180.0],
    [90.0, 180.0],
  ], // Global
];

export const AIS_FILTER_MESSAGE_TYPES = [
  "PositionReport",
  "StandardClassBPositionReport",
  "ShipStaticData",
  "ExtendedClassBPositionReport",
] as const;

export function mapAisTypeToShipType(typeCode?: number | string | null): ShipType {
  if (typeCode === undefined || typeCode === null) return "cargo";
  const code = Number(typeCode);
  if (code >= 30 && code <= 32) return "fishing";
  if (code === 35 || code === 55) return "military";
  if (code === 52 || (code >= 50 && code <= 59)) return "tug";
  if (code >= 60 && code <= 69) return "passenger";
  if (code >= 70 && code <= 79) return "cargo";
  if (code >= 80 && code <= 89) return "tanker";
  return "cargo";
}

/** Validates and normalizes heading (AIS standard uses 511 for 'not available'). */
export function normalizeHeading(
  trueHdg?: number | null,
  cog?: number | null,
  fallbackHeading?: number
): number {
  if (
    trueHdg !== undefined &&
    trueHdg !== null &&
    trueHdg >= 0 &&
    trueHdg <= 360 &&
    trueHdg !== 511
  ) {
    return trueHdg;
  }
  if (cog !== undefined && cog !== null && cog >= 0 && cog <= 360 && cog !== 360) {
    return cog;
  }
  return fallbackHeading ?? 0;
}

export interface ParsedAisUpdate {
  shipId: string;
  ship: Ship;
}

/**
 * Pure parser for AISStream.io WebSocket JSON payloads.
 * Returns a merged Ship update when valid, or null to ignore.
 */
export function parseAisStreamMessage(
  data: Record<string, any>,
  existingLookup: (shipId: string) => Ship | undefined
): ParsedAisUpdate | null {
  const msgType = data.MessageType;
  const meta = data.MetaData || {};
  const mmsi = String(meta.MMSI || meta.MMSI_String || "").trim();
  if (!mmsi) return null;

  const shipId = `SH_${mmsi}`;
  const timeUtc: string = meta.time_utc || new Date().toISOString();
  const shipName: string = (meta.ShipName || "").trim();
  const msgBody = data.Message || {};
  const existingShip = existingLookup(shipId);

  if (
    msgType === "PositionReport" ||
    msgType === "StandardClassBPositionReport" ||
    msgType === "ExtendedClassBPositionReport"
  ) {
    const posReport =
      msgBody.PositionReport ||
      msgBody.StandardClassBPositionReport ||
      msgBody.ExtendedClassBPositionReport ||
      {};

    const latRaw =
      posReport.Latitude !== undefined ? posReport.Latitude : meta.latitude;
    const lonRaw =
      posReport.Longitude !== undefined ? posReport.Longitude : meta.longitude;

    if (latRaw === undefined || lonRaw === undefined) return null;
    const lat = Number(latRaw);
    const lon = Number(lonRaw);

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      Math.abs(lat) > 90.0 ||
      Math.abs(lon) > 180.0 ||
      (Math.abs(lat) < 0.0001 && Math.abs(lon) < 0.0001)
    ) {
      return null;
    }

    const speedKts = Math.max(0, Number(posReport.Sog || 0));
    const cog = posReport.Cog !== undefined ? Number(posReport.Cog) : undefined;
    const trueHdg =
      posReport.TrueHeading !== undefined ? Number(posReport.TrueHeading) : undefined;
    const hdg = normalizeHeading(trueHdg, cog, existingShip?.heading_deg);

    const nextPath: [number, number][] = existingShip ? [...existingShip.path] : [];
    const lastPt = nextPath[nextPath.length - 1];
    if (
      !lastPt ||
      Math.abs(lastPt[0] - lat) > 0.0001 ||
      Math.abs(lastPt[1] - lon) > 0.0001
    ) {
      nextPath.push([lat, lon]);
      if (nextPath.length > 50) {
        nextPath.shift();
      }
    }

    const cleanName =
      shipName ||
      (posReport.Name ? String(posReport.Name).trim() : "") ||
      existingShip?.name ||
      `MMSI ${mmsi}`;

    const typeCode = posReport.Type || posReport.ShipType;
    const shipType = typeCode
      ? mapAisTypeToShipType(typeCode)
      : existingShip?.shipType || "cargo";

    return {
      shipId,
      ship: {
        id: shipId,
        name: cleanName,
        mmsi,
        operator: existingShip?.operator || "Live AIS Vessel",
        shipType,
        lat,
        lon,
        heading_deg: hdg,
        speed_kts: speedKts,
        draft_m: existingShip?.draft_m || 7.0,
        length_m: existingShip?.length_m || 110.0,
        beam_m: existingShip?.beam_m || 20.0,
        callsign: existingShip?.callsign,
        imo: existingShip?.imo,
        nav_status:
          posReport.NavigationalStatus !== undefined
            ? String(posReport.NavigationalStatus)
            : existingShip?.nav_status,
        origin_port: existingShip?.origin_port || "Unknown Port",
        destination_port: existingShip?.destination_port || "In Transit",
        eta: existingShip?.eta,
        country: existingShip?.country || "International",
        flag: existingShip?.flag,
        is_live: true,
        path: nextPath,
        lastUpdate: timeUtc,
      },
    };
  }

  if (msgType === "ShipStaticData" && existingShip) {
    const staticData = msgBody.ShipStaticData || {};
    const cleanName =
      (staticData.Name ? String(staticData.Name).trim() : "") || shipName;
    const callsign = staticData.CallSign
      ? String(staticData.CallSign).trim()
      : undefined;
    const imo = staticData.ImoNumber ? Number(staticData.ImoNumber) : undefined;
    const typeCode = staticData.Type;
    const shipType = typeCode ? mapAisTypeToShipType(typeCode) : undefined;
    const destination = staticData.Destination
      ? String(staticData.Destination).trim()
      : undefined;
    const draught = staticData.MaximumStaticDraught || staticData.Draught;

    let lengthM: number | undefined;
    let beamM: number | undefined;
    if (staticData.Dimension) {
      const dimA = Number(staticData.Dimension.A || 0);
      const dimB = Number(staticData.Dimension.B || 0);
      const dimC = Number(staticData.Dimension.C || 0);
      const dimD = Number(staticData.Dimension.D || 0);
      if (dimA + dimB > 0) lengthM = dimA + dimB;
      if (dimC + dimD > 0) beamM = dimC + dimD;
    }

    return {
      shipId,
      ship: {
        ...existingShip,
        name: cleanName || existingShip.name,
        callsign: callsign || existingShip.callsign,
        imo: imo || existingShip.imo,
        shipType: shipType || existingShip.shipType,
        destination_port: destination || existingShip.destination_port,
        draft_m: draught ? Number(draught) : existingShip.draft_m,
        length_m: lengthM || existingShip.length_m,
        beam_m: beamM || existingShip.beam_m,
        lastUpdate: timeUtc,
      },
    };
  }

  return null;
}
