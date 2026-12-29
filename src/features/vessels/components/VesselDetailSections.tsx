import ArrowBack from "@mui/icons-material/ArrowBack";
import DirectionsBoat from "@mui/icons-material/DirectionsBoat";
import Explore from "@mui/icons-material/Explore";
import LocationOn from "@mui/icons-material/LocationOn";
import PushPin from "@mui/icons-material/PushPin";
import PushPinOutlined from "@mui/icons-material/PushPinOutlined";
import Refresh from "@mui/icons-material/Refresh";
import Schedule from "@mui/icons-material/Schedule";
import Speed from "@mui/icons-material/Speed";
import Straighten from "@mui/icons-material/Straighten";
import Waves from "@mui/icons-material/Waves";
import {
  Box,
  Chip,
  Divider,
  Fade,
  Grow,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import type { ReactNode } from "react";
import { getShipTypeConfig, type Ship } from "../types/Ship";
import ShipThumb from "./ShipThumb";

const PAGE_MUTED = "rgba(255,255,255,0.55)";
const PAGE_TEXT = "rgba(255,255,255,0.92)";

function InfoBlock({
  icon,
  label,
  value,
  delay,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  delay: number;
}) {
  return (
    <Grow in timeout={500 + delay}>
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: "#1d1f20",
          border: "1px solid rgba(255,255,255,0.08)",
          transition: "border-color 0.2s ease",
          "&:hover": { borderColor: "rgba(6,182,212,0.4)" },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} mb={0.75}>
          {icon}
          <Typography variant="caption" sx={{ color: PAGE_MUTED }}>
            {label}
          </Typography>
        </Stack>
        <Typography variant="h6" fontWeight={700} sx={{ color: PAGE_TEXT }}>
          {value}
        </Typography>
      </Box>
    </Grow>
  );
}

export function VesselHeroHeader({
  ship,
  tracked,
  isRefetching,
  onBack,
  onRefresh,
  onToggleTrack,
}: {
  ship: Ship;
  tracked: boolean;
  isRefetching: boolean;
  onBack: () => void;
  onRefresh: () => void;
  onToggleTrack: () => void;
}) {
  const typeConfig = getShipTypeConfig(ship.shipType);

  return (
    <Box sx={{ position: "relative", height: { xs: 220, md: 300 }, overflow: "hidden" }}>
      <ShipThumb
        shipType={ship.shipType}
        iconSize={340}
        sx={{
          animation: "heroZoom 8s ease-out forwards",
          "@keyframes heroZoom": {
            from: { transform: "scale(1.1)" },
            to: { transform: "scale(1)" },
          },
        }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, #0f1113 0%, rgba(15,17,19,0.6) 50%, rgba(15,17,19,0.3) 100%)",
        }}
      />
      <IconButton
        onClick={onBack}
        sx={{
          position: "absolute",
          top: 16,
          left: 16,
          bgcolor: "rgba(0,0,0,0.5)",
          color: "#fff",
          "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
        }}
      >
        <ArrowBack />
      </IconButton>

      <Stack direction="row" spacing={1} sx={{ position: "absolute", top: 16, right: 16 }}>
        <Tooltip title="Refresh AIS Data">
          <IconButton
            onClick={onRefresh}
            sx={{
              bgcolor: "rgba(0,0,0,0.5)",
              color: "#fff",
              "&:hover": { bgcolor: "rgba(0,0,0,0.7)", color: "#22d3ee" },
            }}
          >
            <Refresh
              sx={{
                fontSize: 18,
                animation: isRefetching ? "spin 1s linear infinite" : "none",
                "@keyframes spin": {
                  "0%": { transform: "rotate(0deg)" },
                  "100%": { transform: "rotate(360deg)" },
                },
              }}
            />
          </IconButton>
        </Tooltip>

        <IconButton
          onClick={onToggleTrack}
          aria-label={tracked ? "Stop tracking vessel" : "Track vessel"}
          sx={{
            bgcolor: "rgba(0,0,0,0.5)",
            color: tracked ? "#22d3ee" : "#fff",
            border: "1px solid",
            borderColor: tracked ? "rgba(34,211,238,0.6)" : "transparent",
            "&:hover": { bgcolor: "rgba(0,0,0,0.7)", color: "#22d3ee" },
          }}
        >
          {tracked ? <PushPin /> : <PushPinOutlined />}
        </IconButton>
      </Stack>

      <Fade in timeout={600}>
        <Box sx={{ position: "absolute", bottom: 24, left: 24, right: 24 }}>
          <Stack direction="row" alignItems="center" spacing={1} mb={0.5} flexWrap="wrap">
            <DirectionsBoat sx={{ color: typeConfig.color }} />
            <Typography variant="h4" fontWeight={800} color="#fff">
              {ship.name}
            </Typography>
            <Chip
              label={typeConfig.label}
              size="small"
              sx={{ bgcolor: typeConfig.color, color: "#0b1117", fontWeight: 700 }}
            />
            {ship.is_live && (
              <Chip
                label="AIS LIVE"
                size="small"
                sx={{
                  bgcolor: "rgba(34,197,94,0.2)",
                  color: "#22c55e",
                  border: "1px solid rgba(34,197,94,0.4)",
                  fontWeight: 700,
                }}
              />
            )}
          </Stack>
          <Typography variant="body1" color="rgba(255,255,255,0.75)">
            {ship.operator} · MMSI {ship.mmsi} · {ship.id}
          </Typography>
        </Box>
      </Fade>
    </Box>
  );
}

export function VesselTelemetryGrid({ ship }: { ship: Ship }) {
  const lastUpdate = new Date(ship.lastUpdate).toLocaleString();

  return (
    <>
      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: PAGE_TEXT }}>
        Voyage Telemetry
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 1.5,
          mb: 3,
        }}
      >
        <InfoBlock
          icon={<Speed sx={{ fontSize: 18, color: "primary.main" }} />}
          label="Speed Over Ground"
          value={`${ship.speed_kts} kn`}
          delay={0}
        />
        <InfoBlock
          icon={<Explore sx={{ fontSize: 18, color: "primary.main" }} />}
          label="Heading"
          value={`${ship.heading_deg}°`}
          delay={80}
        />
        <InfoBlock
          icon={<Waves sx={{ fontSize: 18, color: "primary.main" }} />}
          label="Draft"
          value={`${ship.draft_m} m`}
          delay={160}
        />
        <InfoBlock
          icon={<Schedule sx={{ fontSize: 18, color: "primary.main" }} />}
          label="Last Update"
          value={lastUpdate}
          delay={240}
        />
      </Box>
    </>
  );
}

export function VesselPositionCard({
  ship,
  waypoints,
  isLoadingTrack,
}: {
  ship: Ship;
  waypoints: [number, number][];
  isLoadingTrack: boolean;
}) {
  return (
    <Fade in timeout={900}>
      <Box
        sx={{
          p: 2.5,
          borderRadius: 2,
          bgcolor: "#1d1f20",
          border: "1px solid rgba(255,255,255,0.08)",
          mb: 3,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
          <LocationOn sx={{ color: "primary.main" }} />
          <Typography variant="subtitle2" fontWeight={700} sx={{ color: PAGE_TEXT }}>
            Current Position
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ color: PAGE_MUTED }} gutterBottom>
          Latitude: {ship.lat.toFixed(4)}° · Longitude: {ship.lon.toFixed(4)}°
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ color: PAGE_TEXT }}>
          Route Waypoints ({waypoints.length})
        </Typography>
        <Stack spacing={0.75} sx={{ mt: 1, maxHeight: 320, overflow: "auto" }}>
          {waypoints.length > 0 ? (
            waypoints.map((point, i) => (
              <Grow in key={i} timeout={400 + Math.min(i, 10) * 50}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    py: 0.75,
                    px: 1.5,
                    borderRadius: 1.5,
                    bgcolor: "rgba(255,255,255,0.06)",
                  }}
                >
                  <Chip
                    label={i + 1}
                    size="small"
                    sx={{
                      width: 28,
                      height: 24,
                      fontSize: "0.7rem",
                      bgcolor: "primary.main",
                      color: "#fff",
                    }}
                  />
                  <Typography variant="body2" sx={{ color: PAGE_TEXT }}>
                    {point[0].toFixed(3)}°, {point[1].toFixed(3)}°
                  </Typography>
                </Box>
              </Grow>
            ))
          ) : (
            <Typography variant="caption" sx={{ color: PAGE_MUTED }}>
              {isLoadingTrack
                ? "Retrieving trajectory waypoints..."
                : "No historical waypoints recorded yet."}
            </Typography>
          )}
        </Stack>
      </Box>
    </Fade>
  );
}

export function VesselSpecsCard({ ship }: { ship: Ship }) {
  const typeConfig = getShipTypeConfig(ship.shipType);

  const detailRows: [string, string | number][] = [
    ["Ship ID", ship.id],
    ["Name", ship.name],
    ["MMSI", ship.mmsi],
    ["Call Sign", ship.callsign || "N/A"],
    ["IMO Number", ship.imo ? String(ship.imo) : "N/A"],
    ["Operator", ship.operator],
    ["Vessel Type", typeConfig.label],
    ["Length Overall", `${ship.length_m} m`],
    ["Beam / Width", ship.beam_m ? `${ship.beam_m} m` : "N/A"],
    ["Maximum Draft", `${ship.draft_m} m`],
    ["Origin Port", ship.origin_port],
    ["Destination", ship.destination_port],
    ["ETA", ship.eta || "In Transit"],
    ["Country / Flag", ship.country || "International"],
  ];

  return (
    <Fade in timeout={1000}>
      <Box
        sx={{
          p: 2.5,
          borderRadius: 2,
          bgcolor: "#1d1f20",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
          <Straighten sx={{ color: "primary.main", fontSize: 18 }} />
          <Typography variant="subtitle2" fontWeight={700} sx={{ color: PAGE_TEXT }}>
            Vessel Specifications & Identity
          </Typography>
        </Stack>
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          {detailRows.map(([label, value], i, arr) => (
            <Box
              key={label}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                py: 0.75,
                borderBottom:
                  i < arr.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}
            >
              <Typography variant="body2" sx={{ color: PAGE_MUTED }}>
                {label}
              </Typography>
              <Typography variant="body2" fontWeight={600} sx={{ color: PAGE_TEXT }}>
                {value}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>
    </Fade>
  );
}
