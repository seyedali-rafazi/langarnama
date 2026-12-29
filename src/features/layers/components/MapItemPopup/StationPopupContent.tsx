import Close from "@mui/icons-material/Close";
import Sensors from "@mui/icons-material/Sensors";
import { Box, Chip, IconButton, Stack, Typography } from "@mui/material";
import type { CoastalStation } from "../../types/CoastalStation";
import { PopupInfoRow } from "./PopupInfoRow";

export function StationPopupContent({
  station,
  onClose,
}: {
  station: CoastalStation;
  onClose: () => void;
}) {
  return (
    <>
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          bgcolor: "rgba(124,58,237,0.15)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" spacing={0.5} alignItems="center" mb={0.5}>
              <Sensors sx={{ color: "#a78bfa", fontSize: 18 }} />
              <Typography variant="subtitle2" fontWeight={700}>
                {station.name}
              </Typography>
            </Stack>
            <Chip
              label={station.type}
              size="small"
              sx={{
                height: 18,
                fontSize: "0.65rem",
                bgcolor: "#7c3aed",
                color: "#fff",
              }}
            />
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: "text.secondary" }}>
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>
      </Box>
      <Box sx={{ px: 1.5, py: 1.25 }}>
        <PopupInfoRow label="Signal" value={station.frequency} />
        <PopupInfoRow label="Range" value={`${station.range_nm} NM`} />
        <PopupInfoRow label="Operator" value={station.operator} />
        <PopupInfoRow label="Status" value={station.status} />
        <PopupInfoRow
          label="Position"
          value={`${station.lat.toFixed(3)}°, ${station.lon.toFixed(3)}°`}
        />
      </Box>
    </>
  );
}
