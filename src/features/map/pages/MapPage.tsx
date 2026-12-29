import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import MapEntitiesLayer from "../../layers/components/MapEntitiesLayer";
import MapItemPopup from "../../layers/components/MapItemPopup/MapItemPopup";
import ShipLegend from "../../layers/components/ShipLegend";
import { useMapLayers } from "../../layers/context/MapLayersContext";
import MapShipBadge from "../../tracking/components/MapShipBadge";
import MapViewportShipSynchronizer from "../../tracking/components/MapViewportShipSynchronizer";
import LangarnamaMap from "../components/LangarnamaMap";
import MapControlBox from "../components/MapControlBox";
import MapActivityController from "../components/controllers/MapActivityController";
import MapFocusController from "../components/controllers/MapFocusController";
import CoordinateDisplay from "../components/controls/CoordinateDisplay/CoordinateDisplay";

interface MapPageProps {
  mapActive?: boolean;
}

const LEGEND_MARGIN = { top: 0, bottom: 24, left: 24, right: 0 };

export default function MapPage({ mapActive = true }: MapPageProps) {
  const theme = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const { focusEntity } = useMapLayers();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    const shipId = searchParams.get("select");
    if (!shipId) return;

    focusEntity("ships", shipId);
    setSearchParams({}, { replace: true });
  }, [searchParams, focusEntity, setSearchParams]);

  return (
    <Box sx={{ width: "100%", height: "100%" }}>
      <LangarnamaMap bottomRightExtra={<MapShipBadge />}>
        {!isMobile && (
          <MapControlBox position="bottom-left">
            <CoordinateDisplay />
          </MapControlBox>
        )}
        <MapViewportShipSynchronizer />
        <MapActivityController active={mapActive} />
        <MapFocusController />
        <MapEntitiesLayer />
        <MapControlBox position="bottom-left" margin={LEGEND_MARGIN}>
          <ShipLegend />
        </MapControlBox>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 5,
            overflow: "hidden",
          }}
        >
          <MapItemPopup />
        </Box>
      </LangarnamaMap>
    </Box>
  );
}
