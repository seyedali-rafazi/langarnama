import Anchor from "@mui/icons-material/Anchor";
import Close from "@mui/icons-material/Close";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import type { Port } from "../../types/Port";
import { PopupInfoRow } from "./PopupInfoRow";

export function PortPopupContent({
  port,
  onClose,
}: {
  port: Port;
  onClose: () => void;
}) {
  return (
    <>
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          bgcolor: "rgba(34,211,238,0.12)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" spacing={0.5} alignItems="center" mb={0.5}>
              <Anchor sx={{ color: "primary.main", fontSize: 18 }} />
              <Typography variant="subtitle2" fontWeight={700}>
                {port.name}
              </Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {port.city}, {port.country}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: "text.secondary" }}>
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>
      </Box>
      <Box sx={{ px: 1.5, py: 1.25 }}>
        <PopupInfoRow label="UN/LOCODE" value={port.locode} />
        <PopupInfoRow label="Berths" value={port.berths} />
        <PopupInfoRow label="Max draft" value={`${port.maxDraft_m} m`} />
        <PopupInfoRow
          label="Position"
          value={`${port.lat.toFixed(3)}°, ${port.lon.toFixed(3)}°`}
        />
      </Box>
    </>
  );
}
