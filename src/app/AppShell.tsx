import { Box } from "@mui/material";
import { lazy, Suspense, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import WaveLoader from "../shared/components/ui/WaveLoader";

const MapPage = lazy(() => import("../features/map/pages/MapPage"));

/**
 * Keeps the map mounted (paused) once visited so navigating between `/` and
 * `/ship` never tears down MapLibre + deck.gl, while still keeping MapLibre
 * out of the initial bundle when landing directly on `/ship`.
 */
export default function AppShell() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const homeMountedRef = useRef(isHome);

  if (isHome) {
    homeMountedRef.current = true;
  }

  return (
    <Box sx={{ position: "relative", height: "100%", width: "100%" }}>
      {homeMountedRef.current && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            visibility: isHome ? "visible" : "hidden",
            pointerEvents: isHome ? "auto" : "none",
          }}
        >
          <Suspense fallback={<WaveLoader label="INITIALIZING CHART" />}>
            <MapPage mapActive={isHome} />
          </Suspense>
        </Box>
      )}

      <Box
        sx={{
          position: "relative",
          height: "100%",
          width: "100%",
          zIndex: isHome ? 0 : 1,
          bgcolor: isHome ? "transparent" : "background.default",
          overflow: isHome ? "hidden" : "auto",
          pointerEvents: isHome ? "none" : "auto",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
