import ExploreIcon from "@mui/icons-material/Explore";
import { IconButton, Tooltip, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useMap } from "react-map-gl/maplibre";
import { isMapAlive } from "../../../../utils/mapSafety";

export default function CompassControl() {
  const { current: mapRef } = useMap();
  const theme = useTheme();
  const [bearing, setBearing] = useState(0);

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!isMapAlive(map)) return;

    const handleRotate = () => {
      setBearing(map.getBearing());
    };

    map.on("rotate", handleRotate);
    return () => {
      if (isMapAlive(map)) {
        map.off("rotate", handleRotate);
      }
    };
  }, [mapRef]);

  const handleResetNorth = () => {
    const map = mapRef?.getMap();
    if (!isMapAlive(map)) return;
    map.easeTo({ bearing: 0, pitch: 0, duration: 300 });
  };

  return (
    <Tooltip title="Reset Bearing to North" placement="left" arrow>
      <IconButton
        onClick={handleResetNorth}
        size="medium"
        sx={{
          width: 36,
          height: 36,
          borderRadius: "8px",
          color: "text.secondary",
          backgroundColor: "transparent",
          transition: "all 0.2s ease",
          "&:hover": {
            backgroundColor: `${theme.palette.primary.main} !important`,
            color: "white",
            transform: "scale(1.1)",
            borderRadius: "24px",
          },
        }}
      >
        <ExploreIcon
          fontSize="small"
          sx={{ transform: `rotate(${-bearing}deg)`, transition: "transform 0.1s" }}
        />
      </IconButton>
    </Tooltip>
  );
}
