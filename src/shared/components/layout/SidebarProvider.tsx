import Close from "@mui/icons-material/Close";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import { Suspense, useCallback, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MONO_FONT } from "../../constants/typography";
import WaveLoader from "../ui/WaveLoader";
import {
  COLLAPSED_WIDTH,
  PANEL_WIDTH,
  SidebarContext,
  type SidebarItemConfig,
} from "./SidebarContext";
import { SidebarRail } from "./SidebarRail";

interface SidebarProviderProps {
  children: ReactNode;
  config: SidebarItemConfig[];
}

export function SidebarProvider({ children, config }: SidebarProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeComponentId, setActiveComponentId] = useState<string | null>(null);

  const openSidebar = useCallback(
    (id: string) => {
      const item = config.find((i) => i.id === id);
      if (item?.renderPanel) {
        setIsExpanded(true);
        setActiveComponentId(id);
      }
    },
    [config]
  );

  const closeSidebar = useCallback(() => {
    setIsExpanded(false);
    setActiveComponentId(null);
  }, []);

  const toggleSidebar = useCallback(
    (id: string) => {
      if (isExpanded && activeComponentId === id) {
        closeSidebar();
      } else {
        openSidebar(id);
      }
    },
    [isExpanded, activeComponentId, closeSidebar, openSidebar]
  );

  const handleSidebarClick = useCallback(
    (item: SidebarItemConfig) => {
      if (item.navigate) {
        closeSidebar();
        navigate(item.navigate);
      } else if (item.renderPanel) {
        toggleSidebar(item.id);
      }
    },
    [closeSidebar, navigate, toggleSidebar]
  );

  const handleLogoClick = useCallback(() => {
    closeSidebar();
    navigate("/");
  }, [closeSidebar, navigate]);

  const topItems = useMemo(
    () => config.filter((item) => item.position === "top" || !item.position),
    [config]
  );
  const bottomItems = useMemo(
    () => config.filter((item) => item.position === "bottom"),
    [config]
  );

  const activeItem = useMemo(
    () => config.find((i) => i.id === activeComponentId) ?? null,
    [config, activeComponentId]
  );

  const contextValue = useMemo(
    () => ({
      isExpanded,
      sidebarWidth: COLLAPSED_WIDTH,
      activeComponentId,
      openSidebar,
      closeSidebar,
      toggleSidebar,
    }),
    [isExpanded, activeComponentId, openSidebar, closeSidebar, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <Box sx={{ display: "flex", height: "100%", width: "100%", overflow: "hidden" }}>
        <Box
          sx={{
            width: COLLAPSED_WIDTH,
            flexShrink: 0,
            height: "100%",
            position: "relative",
            zIndex: 1400,
            overflow: "hidden",
          }}
        >
          <SidebarRail
            topItems={topItems}
            bottomItems={bottomItems}
            activeComponentId={activeComponentId}
            pathname={location.pathname}
            onItemClick={handleSidebarClick}
            onLogoClick={handleLogoClick}
          />

          <Box
            sx={{
              position: "fixed",
              left: COLLAPSED_WIDTH,
              top: 0,
              bottom: 0,
              width: PANEL_WIDTH,
              zIndex: 1,
              display: "flex",
              flexDirection: "column",
              bgcolor: "rgba(13,19,25,0.96)",
              backdropFilter: "blur(14px)",
              borderRight: "1px solid rgba(34,211,238,0.14)",
              boxShadow: isExpanded ? "12px 0 40px rgba(0,0,0,0.55)" : "none",
              transform: isExpanded ? "translateX(0)" : `translateX(-${PANEL_WIDTH}px)`,
              visibility: isExpanded ? "visible" : "hidden",
              transition:
                "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease, visibility 0.3s",
              pointerEvents: isExpanded ? "auto" : "none",
              overflow: "hidden",
            }}
          >
            {activeItem?.renderPanel && (
              <>
                <Box
                  sx={{
                    px: 2.5,
                    pt: 2,
                    pb: 1.75,
                    borderBottom: "1px solid rgba(34,211,238,0.12)",
                    flexShrink: 0,
                    background:
                      "linear-gradient(180deg, rgba(34,211,238,0.05) 0%, transparent 100%)",
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: "0.55rem",
                          letterSpacing: "0.22em",
                          color: "rgba(34,211,238,0.75)",
                          mb: 0.25,
                        }}
                      >
                        {"// CONTROL MODULE"}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight={800} color="text.primary">
                        {activeItem.textButton}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={closeSidebar}
                      sx={{
                        color: "rgba(255,255,255,0.55)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "10px",
                        "&:hover": {
                          color: "#22d3ee",
                          borderColor: "rgba(34,211,238,0.45)",
                          bgcolor: "rgba(34,211,238,0.08)",
                        },
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </Stack>
                </Box>
                <Box
                  sx={{
                    flex: 1,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    px: 2.5,
                    py: 2,
                    color: "text.primary",
                    minHeight: 0,
                  }}
                >
                  <Suspense fallback={<WaveLoader compact label="LOADING MODULE" />}>
                    {activeItem.renderPanel()}
                  </Suspense>
                </Box>
              </>
            )}
          </Box>
        </Box>

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            height: "100%",
            overflow: "hidden",
            bgcolor: "background.default",
          }}
        >
          {children}
        </Box>
      </Box>
    </SidebarContext.Provider>
  );
}
