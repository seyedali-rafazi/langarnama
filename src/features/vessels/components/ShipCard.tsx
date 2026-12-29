import East from "@mui/icons-material/East";
import PushPin from "@mui/icons-material/PushPin";
import PushPinOutlined from "@mui/icons-material/PushPinOutlined";
import { Box, IconButton, Stack, Tooltip, Typography, alpha } from "@mui/material";
import { memo, useCallback, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { MONO_FONT } from "../../../shared/constants/typography";
import { useWatchlist } from "../context/WatchlistContext";
import { getShipTypeConfig, type Ship } from "../types/Ship";
import { HeadingDial } from "./HeadingDial";

interface ShipCardProps {
  ship: Ship;
}

function DataCell({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontFamily: MONO_FONT,
          fontSize: "0.55rem",
          letterSpacing: "0.12em",
          color: "rgba(255,255,255,0.4)",
          lineHeight: 1.4,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: MONO_FONT,
          fontSize: "0.78rem",
          fontWeight: 600,
          color: "rgba(255,255,255,0.88)",
          lineHeight: 1.3,
        }}
        noWrap
      >
        {value}
      </Typography>
    </Box>
  );
}

function ShipCard({ ship }: ShipCardProps) {
  const navigate = useNavigate();
  const { isTracked, toggleTracked } = useWatchlist();
  const typeConfig = getShipTypeConfig(ship.shipType);
  const underway = ship.speed_kts >= 0.5;
  const tracked = isTracked(ship.id);

  const handleClick = useCallback(() => {
    navigate(`/ship/${ship.id}`);
  }, [navigate, ship.id]);

  const handleTrack = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation();
      toggleTracked(ship.id, ship.name);
    },
    [toggleTracked, ship.id, ship.name]
  );

  return (
    <Box
      onClick={handleClick}
      sx={{
        position: "relative",
        cursor: "pointer",
        height: "100%",
        borderRadius: 1.5,
        overflow: "hidden",
        bgcolor: "#11171c",
        border: "1px solid rgba(255,255,255,0.07)",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px)",
        backgroundSize: "100% 4px",
        transition:
          "border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease",
        "&:hover": {
          borderColor: alpha(typeConfig.color, 0.55),
          bgcolor: "#131a20",
          boxShadow: `0 0 0 1px ${alpha(typeConfig.color, 0.25)}, 0 12px 36px rgba(0,0,0,0.5)`,
          "& .card-cta": {
            color: typeConfig.color,
            "& svg": { transform: "translateX(3px)" },
          },
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 3,
          background: `linear-gradient(180deg, ${typeConfig.color}, ${alpha(typeConfig.color, 0.25)})`,
        }}
      />

      <Box sx={{ p: 2, pl: 2.25 }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.75} mb={0.5}>
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: underway ? "#22c55e" : "#facc15",
                  boxShadow: underway
                    ? "0 0 6px rgba(34,197,94,0.9)"
                    : "0 0 6px rgba(250,204,21,0.7)",
                  flexShrink: 0,
                  animation: underway ? "shipcard-pulse 2s ease-in-out infinite" : "none",
                  "@keyframes shipcard-pulse": {
                    "0%, 100%": { opacity: 1 },
                    "50%": { opacity: 0.35 },
                  },
                }}
              />
              <Typography
                sx={{
                  fontFamily: MONO_FONT,
                  fontSize: "0.55rem",
                  letterSpacing: "0.14em",
                  color: underway ? "#22c55e" : "#facc15",
                }}
              >
                {underway ? "UNDERWAY" : "HOLDING"}
              </Typography>
              <Typography
                sx={{
                  fontFamily: MONO_FONT,
                  fontSize: "0.55rem",
                  letterSpacing: "0.1em",
                  color: "rgba(255,255,255,0.35)",
                }}
              >
                · {ship.id}
              </Typography>
            </Stack>

            <Typography
              variant="subtitle1"
              fontWeight={800}
              noWrap
              sx={{ color: "rgba(255,255,255,0.94)", lineHeight: 1.25 }}
            >
              {ship.name}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              display="block"
              sx={{ color: "rgba(255,255,255,0.5)" }}
            >
              {ship.operator}
            </Typography>

            <Box
              sx={{
                display: "inline-block",
                mt: 0.75,
                px: 0.75,
                py: 0.1,
                borderRadius: 0.75,
                border: `1px solid ${alpha(typeConfig.color, 0.5)}`,
                color: typeConfig.color,
                fontFamily: MONO_FONT,
                fontSize: "0.58rem",
                letterSpacing: "0.12em",
              }}
            >
              {typeConfig.shortLabel.toUpperCase()}
            </Box>
          </Box>

          <HeadingDial heading={ship.heading_deg} color={typeConfig.color} />
        </Stack>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 1,
            mt: 1.75,
            py: 1,
            borderTop: "1px solid rgba(255,255,255,0.07)",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <DataCell label="SPD" value={`${ship.speed_kts}kn`} />
          <DataCell label="LOA" value={`${ship.length_m}m`} />
          <DataCell label="DFT" value={`${ship.draft_m}m`} />
          <DataCell label="WPT" value={`${ship.path.length}`} />
        </Box>

        <Stack direction="row" alignItems="center" spacing={1} mt={1.25} sx={{ minWidth: 0 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              noWrap
              sx={{ fontSize: "0.72rem", fontWeight: 600, color: "rgba(255,255,255,0.82)" }}
            >
              {ship.origin_port}
            </Typography>
          </Box>
          <Box
            sx={{
              flexShrink: 0,
              width: 26,
              borderTop: `1px dashed ${alpha(typeConfig.color, 0.7)}`,
              position: "relative",
              "&::after": {
                content: '""',
                position: "absolute",
                right: -1,
                top: -3,
                border: "3px solid transparent",
                borderLeftColor: alpha(typeConfig.color, 0.9),
              },
            }}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              noWrap
              textAlign="right"
              sx={{ fontSize: "0.72rem", fontWeight: 600, color: "rgba(255,255,255,0.82)" }}
            >
              {ship.destination_port}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" alignItems="center" justifyContent="space-between" mt={1.25}>
          <Typography
            sx={{
              fontFamily: MONO_FONT,
              fontSize: "0.58rem",
              letterSpacing: "0.08em",
              color: "rgba(255,255,255,0.38)",
            }}
          >
            MMSI {ship.mmsi}
          </Typography>

          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Tooltip title={tracked ? "Stop tracking" : "Track vessel"}>
              <IconButton
                size="small"
                onClick={handleTrack}
                sx={{
                  width: 26,
                  height: 26,
                  color: tracked ? "#22d3ee" : "rgba(255,255,255,0.35)",
                  "&:hover": { color: "#22d3ee", bgcolor: "rgba(34,211,238,0.1)" },
                }}
              >
                {tracked ? (
                  <PushPin sx={{ fontSize: 15 }} />
                ) : (
                  <PushPinOutlined sx={{ fontSize: 15 }} />
                )}
              </IconButton>
            </Tooltip>
            <Typography
              className="card-cta"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.25,
                fontFamily: MONO_FONT,
                fontSize: "0.6rem",
                letterSpacing: "0.12em",
                color: "rgba(255,255,255,0.45)",
                transition: "color 0.2s ease",
                "& svg": { fontSize: 13, transition: "transform 0.2s ease" },
              }}
            >
              DETAIL <East />
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

export default memo(ShipCard);
