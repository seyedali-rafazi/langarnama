import { Box, Chip, Divider, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { getShipTypeConfig, type Ship } from "../../../vessels/types/Ship";
import type { LayerCategory, MapEntity } from "../../context/MapLayersContext";
import type { CoastalStation } from "../../types/CoastalStation";
import type { Port } from "../../types/Port";

interface SelectedEntityCardProps {
  category: LayerCategory;
  id: string;
  icon: ReactNode;
  data: MapEntity;
}

export function SelectedEntityCard({
  category,
  id,
  icon,
  data,
}: SelectedEntityCardProps) {
  return (
    <>
      <Divider sx={{ mb: 1 }} />
      <Box
        sx={{
          p: 1.5,
          borderRadius: 2,
          bgcolor: "grey.A100",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={0.5} mb={1}>
          {icon}
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            SELECTED
          </Typography>
          <Chip
            label={id}
            size="small"
            sx={{ height: 18, fontSize: "0.6rem", ml: "auto" }}
          />
        </Stack>

        {category === "ships" && (() => {
          const ship = data as Ship;
          const typeCfg = getShipTypeConfig(ship.shipType);
          return (
            <>
              <Typography variant="body2" fontWeight={700}>
                {ship.name}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                <Chip
                  label={typeCfg.label}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "0.6rem",
                    bgcolor: typeCfg.color,
                    color: "#0b1117",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {ship.operator}
                </Typography>
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 0.5 }}
              >
                {ship.origin_port} → {ship.destination_port}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {ship.speed_kts} kn · Draft {ship.draft_m} m
              </Typography>
            </>
          );
        })()}

        {category === "ports" && (() => {
          const port = data as Port;
          return (
            <>
              <Typography variant="body2" fontWeight={700}>
                {port.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {port.locode}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 0.5 }}
              >
                {port.city} · {port.berths} berths
              </Typography>
            </>
          );
        })()}

        {category === "stations" && (() => {
          const station = data as CoastalStation;
          return (
            <>
              <Typography variant="body2" fontWeight={700}>
                {station.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {station.type} · {station.frequency}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 0.5 }}
              >
                Range: {station.range_nm} NM · {station.status}
              </Typography>
            </>
          );
        })()}
      </Box>
    </>
  );
}
