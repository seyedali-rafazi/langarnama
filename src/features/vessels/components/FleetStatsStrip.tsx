import { Box, Typography } from "@mui/material";
import { MONO_FONT } from "../../../shared/constants/typography";

interface StatItemProps {
  label: string;
  value: string | number;
  accent?: string;
  active?: boolean;
  onClick?: () => void;
}

function StatItem({ label, value, accent, active, onClick }: StatItemProps) {
  return (
    <Box
      onClick={onClick}
      sx={{
        px: { xs: 1.25, sm: 1.5, lg: 2 },
        py: { xs: 1, lg: 1.25 },
        minWidth: 0,
        cursor: onClick ? "pointer" : "default",
        borderRadius: { xs: 1, lg: 0 },
        border: "1px solid",
        borderColor: active
          ? "rgba(34,211,238,0.5)"
          : { xs: "rgba(255,255,255,0.07)", lg: "transparent" },
        bgcolor: active
          ? "rgba(34,211,238,0.08)"
          : { xs: "rgba(255,255,255,0.03)", lg: "transparent" },
        transition: "all 0.2s ease",
        "&:hover": onClick
          ? {
              bgcolor: active
                ? "rgba(34,211,238,0.12)"
                : { xs: "rgba(255,255,255,0.06)", lg: "rgba(255,255,255,0.04)" },
            }
          : undefined,
      }}
    >
      <Typography
        sx={{
          fontFamily: MONO_FONT,
          fontSize: { xs: "0.52rem", sm: "0.55rem", lg: "0.58rem" },
          letterSpacing: { xs: "0.06em", sm: "0.1em", lg: "0.14em" },
          color: "rgba(255,255,255,0.42)",
          lineHeight: 1.35,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: MONO_FONT,
          fontSize: { xs: "1rem", sm: "1.1rem", lg: "1.3rem" },
          fontWeight: 700,
          lineHeight: 1.25,
          mt: 0.25,
          color: accent ?? "rgba(255,255,255,0.92)",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

interface FleetStatsStripProps {
  totalVessels: number;
  underwayCount: number;
  avgSpeed: number;
  operatorCount: number;
  activeCount: number;
  trackedCount: number;
  trackedOnly: boolean;
  onToggleTrackedOnly: () => void;
}

export function FleetStatsStrip({
  totalVessels,
  underwayCount,
  avgSpeed,
  operatorCount,
  activeCount,
  trackedCount,
  trackedOnly,
  onToggleTrackedOnly,
}: FleetStatsStripProps) {
  return (
    <Box
      sx={{
        mb: 2.5,
        borderRadius: 1.5,
        border: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(17,23,28,0.85)",
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(6, minmax(0, 1fr))",
        },
        gap: { xs: 0.75, sm: 0.75, lg: 0 },
        p: { xs: 0.75, sm: 0.75, lg: 0 },
        overflow: "hidden",
        "& > *": {
          lg: {
            "&:not(:last-child)": {
              borderRight: "1px solid rgba(255,255,255,0.07)",
            },
          },
        },
      }}
    >
      <StatItem label="VESSELS" value={totalVessels} />
      <StatItem label="UNDERWAY" value={underwayCount} accent="#22c55e" />
      <StatItem label="AVG SPD" value={`${avgSpeed}kn`} />
      <StatItem label="OPERATORS" value={operatorCount} />
      <StatItem label="IN VIEW" value={activeCount} accent="#22d3ee" />
      <StatItem
        label="TRACKED"
        value={trackedCount}
        accent={trackedOnly ? "#22d3ee" : undefined}
        active={trackedOnly}
        onClick={onToggleTrackedOnly}
      />
    </Box>
  );
}
