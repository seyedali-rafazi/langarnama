import Close from "@mui/icons-material/Close";
import Delete from "@mui/icons-material/Delete";
import DirectionsBoat from "@mui/icons-material/DirectionsBoat";
import Explore from "@mui/icons-material/Explore";
import Speed from "@mui/icons-material/Speed";
import Straighten from "@mui/icons-material/Straighten";
import Timeline from "@mui/icons-material/Timeline";
import Waves from "@mui/icons-material/Waves";
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useLiveShipEngine } from "../../../tracking/context/LiveShipContext";
import { useWakes } from "../../../tracking/context/WakesContext";
import { formatHeading } from "../../../tracking/services/shipMovement";
import ShipThumb from "../../../vessels/components/ShipThumb";
import { getShipTypeConfig, type Ship } from "../../../vessels/types/Ship";
import { POPUP_MUTED, POPUP_TEXT, PopupInfoRow } from "./PopupInfoRow";

function formatEta(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${mins.toString().padStart(2, "0")}m`;
}

export function ShipPopupContent({
  ship,
  onClose,
}: {
  ship: Ship;
  onClose: () => void;
}) {
  const { addWake, removeWake, hasWake } = useWakes();
  const { getVoyage } = useLiveShipEngine();
  const wakeExists = hasWake(ship.id);
  const typeConfig = getShipTypeConfig(ship.shipType);
  const voyage = getVoyage(ship.id);

  return (
    <>
      <Box sx={{ position: "relative", height: 90 }}>
        <ShipThumb shipType={ship.shipType} iconSize={110} />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(29,31,32,0.9) 0%, transparent 70%)",
          }}
        />
        <IconButton
          size="small"
          onClick={onClose}
          sx={{
            position: "absolute",
            top: 4,
            right: 4,
            bgcolor: "rgba(0,0,0,0.5)",
            color: "#fff",
            p: 0.5,
          }}
        >
          <Close sx={{ fontSize: 16 }} />
        </IconButton>
        <Box sx={{ position: "absolute", bottom: 8, left: 10 }}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <DirectionsBoat sx={{ color: typeConfig.color, fontSize: 16 }} />
            <Typography variant="subtitle2" fontWeight={700} color="#fff">
              {ship.name}
            </Typography>
            <Chip
              label={typeConfig.shortLabel}
              size="small"
              sx={{
                height: 18,
                fontSize: "0.65rem",
                bgcolor: typeConfig.color,
                color: "#0b1117",
                fontWeight: 700,
              }}
            />
          </Stack>
          <Typography variant="caption" color="rgba(255,255,255,0.75)">
            {ship.operator} · MMSI {ship.mmsi}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ px: 1.5, py: 1.25 }}>
        <Stack direction="row" spacing={1} mb={1}>
          <Box
            sx={{
              flex: 1,
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: "rgba(255,255,255,0.06)",
              textAlign: "center",
            }}
          >
            <Speed sx={{ color: typeConfig.color, fontSize: 14 }} />
            <Typography variant="caption" display="block" fontSize="0.6rem" sx={{ color: POPUP_MUTED }}>
              Speed
            </Typography>
            <Typography variant="caption" fontWeight={700} sx={{ color: POPUP_TEXT }}>
              {ship.speed_kts} kn
            </Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: "rgba(255,255,255,0.06)",
              textAlign: "center",
            }}
          >
            <Explore sx={{ color: typeConfig.color, fontSize: 14 }} />
            <Typography variant="caption" display="block" fontSize="0.6rem" sx={{ color: POPUP_MUTED }}>
              Hdg
            </Typography>
            <Typography variant="caption" fontWeight={700} sx={{ color: POPUP_TEXT }}>
              {formatHeading(ship.heading_deg)}°
            </Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: "rgba(255,255,255,0.06)",
              textAlign: "center",
            }}
          >
            <Waves sx={{ color: typeConfig.color, fontSize: 14 }} />
            <Typography variant="caption" display="block" fontSize="0.6rem" sx={{ color: POPUP_MUTED }}>
              Draft
            </Typography>
            <Typography variant="caption" fontWeight={700} sx={{ color: POPUP_TEXT }}>
              {ship.draft_m} m
            </Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: "rgba(255,255,255,0.06)",
              textAlign: "center",
            }}
          >
            <Straighten sx={{ color: typeConfig.color, fontSize: 14 }} />
            <Typography variant="caption" display="block" fontSize="0.6rem" sx={{ color: POPUP_MUTED }}>
              LOA
            </Typography>
            <Typography variant="caption" fontWeight={700} sx={{ color: POPUP_TEXT }}>
              {ship.length_m} m
            </Typography>
          </Box>
        </Stack>
        <Divider sx={{ mb: 0.75 }} />
        <PopupInfoRow label="From" value={ship.origin_port} />
        <PopupInfoRow label="To" value={ship.destination_port} />
        {voyage && (
          <>
            <PopupInfoRow
              label="Distance to go"
              value={`${voyage.remainingNm.toFixed(0)} NM`}
            />
            <PopupInfoRow label="ETA" value={formatEta(voyage.etaMinutes)} />
          </>
        )}
        <PopupInfoRow
          label="Position"
          value={`${ship.lat.toFixed(3)}°, ${ship.lon.toFixed(3)}°`}
        />
        <Button
          fullWidth
          size="small"
          variant={wakeExists ? "outlined" : "contained"}
          color={wakeExists ? "error" : "primary"}
          startIcon={wakeExists ? <Delete /> : <Timeline />}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            if (wakeExists) {
              removeWake(ship.id);
            } else {
              addWake(ship.id);
            }
          }}
          sx={{ mt: 1.25, py: 0.75, fontWeight: 600 }}
        >
          {wakeExists ? "Delete Wake" : "Draw Wake"}
        </Button>
      </Box>
    </>
  );
}
