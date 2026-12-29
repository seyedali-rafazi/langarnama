import { Box, Stack, Tooltip, Typography } from "@mui/material";
import { MONO_FONT } from "../../constants/typography";
import { COLLAPSED_WIDTH, type SidebarItemConfig } from "./SidebarContext";

interface SidebarRailProps {
  topItems: SidebarItemConfig[];
  bottomItems: SidebarItemConfig[];
  activeComponentId: string | null;
  pathname: string;
  onItemClick: (item: SidebarItemConfig) => void;
  onLogoClick: () => void;
}

const tooltipSlotProps = {
  tooltip: {
    sx: {
      bgcolor: "#0b1117",
      border: "1px solid rgba(34,211,238,0.35)",
      color: "rgba(255,255,255,0.9)",
      fontFamily: MONO_FONT,
      fontSize: "0.62rem",
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      px: 1.25,
      py: 0.5,
    },
  },
  arrow: { sx: { color: "#0b1117" } },
};

export function SidebarRail({
  topItems,
  bottomItems,
  activeComponentId,
  pathname,
  onItemClick,
  onLogoClick,
}: SidebarRailProps) {
  const renderItems = (items: SidebarItemConfig[]) => (
    <Stack spacing={1} alignItems="center">
      {items.map((item) => {
        const isActive =
          activeComponentId === item.id ||
          pathname === item.navigate ||
          Boolean(
            item.navigate &&
              item.navigate !== "/" &&
              pathname.startsWith(item.navigate)
          );

        return (
          <Tooltip
            key={item.id}
            title={item.textButton}
            placement="right"
            arrow
            slotProps={tooltipSlotProps}
          >
            <Box
              onClick={() => onItemClick(item)}
              role="button"
              aria-label={item.textButton}
              sx={{
                position: "relative",
                width: 46,
                height: 46,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                borderRadius: "14px",
                color: isActive ? "#22d3ee" : "rgba(255,255,255,0.45)",
                bgcolor: isActive ? "rgba(34,211,238,0.1)" : "transparent",
                boxShadow: isActive
                  ? "inset 0 0 0 1px rgba(34,211,238,0.4), 0 0 18px rgba(34,211,238,0.12)"
                  : "inset 0 0 0 1px transparent",
                transition: "all 0.22s ease",
                "&:hover": {
                  color: isActive ? "#22d3ee" : "rgba(255,255,255,0.85)",
                  bgcolor: isActive
                    ? "rgba(34,211,238,0.14)"
                    : "rgba(255,255,255,0.05)",
                },
                "& .MuiSvgIcon-root": { fontSize: 21 },
                "&::before": {
                  content: '""',
                  position: "absolute",
                  left: -13,
                  top: "50%",
                  transform: isActive
                    ? "translateY(-50%) scaleY(1)"
                    : "translateY(-50%) scaleY(0)",
                  width: 3,
                  height: 26,
                  borderRadius: "0 3px 3px 0",
                  bgcolor: "#22d3ee",
                  boxShadow: "0 0 10px rgba(34,211,238,0.8)",
                  transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
                },
              }}
            >
              {item.icon}
            </Box>
          </Tooltip>
        );
      })}
    </Stack>
  );

  return (
    <Box
      sx={{
        position: "relative",
        zIndex: 2,
        width: COLLAPSED_WIDTH,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: 1.75,
        px: "13px",
        background: "linear-gradient(180deg, #0f161c 0%, #0a0e12 100%)",
        borderRight: "1px solid rgba(34,211,238,0.12)",
      }}
    >
      <Tooltip title="Langarnama" placement="right" arrow slotProps={tooltipSlotProps}>
        <Box
          onClick={onLogoClick}
          role="button"
          aria-label="Langarnama Home"
          sx={{
            position: "relative",
            width: 50,
            height: 36,
            mb: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "10px",
            overflow: "visible",
            cursor: "pointer",
            bgcolor: "#000000",
            border: "1px solid rgba(34,211,238,0.38)",
            boxShadow: "0 0 22px rgba(6,182,212,0.18)",
            transition: "border-color 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              borderColor: "rgba(34,211,238,0.7)",
              boxShadow: "0 0 26px rgba(6,182,212,0.3)",
            },
          }}
        >
          <Box
            component="img"
            src="/Langarnama%20Nautical%20Logo.png"
            alt="Langarnama Logo"
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              borderRadius: "9px",
              display: "block",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              right: -3,
              top: -3,
              width: 9,
              height: 9,
              borderRadius: "50%",
              bgcolor: "#22c55e",
              border: "2px solid #0a0e12",
              animation: "rail-live 2.2s ease-in-out infinite",
              "@keyframes rail-live": {
                "0%, 100%": { boxShadow: "0 0 0 0 rgba(34,197,94,0.6)" },
                "50%": { boxShadow: "0 0 0 4px rgba(34,197,94,0)" },
              },
            }}
          />
        </Box>
      </Tooltip>
      <Typography
        sx={{
          fontFamily: MONO_FONT,
          fontSize: "0.5rem",
          letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.35)",
          mb: 1.5,
        }}
      >
        LNGR
      </Typography>

      <Box
        sx={{
          width: 30,
          height: "1px",
          mb: 1.5,
          background:
            "linear-gradient(90deg, transparent, rgba(34,211,238,0.4), transparent)",
        }}
      />

      <Box sx={{ flex: 1, width: "100%" }}>{renderItems(topItems)}</Box>

      <Box
        sx={{
          width: 30,
          height: "1px",
          my: 1.5,
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)",
        }}
      />
      {renderItems(bottomItems)}
    </Box>
  );
}
