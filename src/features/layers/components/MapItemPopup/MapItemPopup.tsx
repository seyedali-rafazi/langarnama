import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useMap } from "react-map-gl/maplibre";
import { usePopupScreenPosition } from "../../../map/hooks/usePopupScreenPosition";
import { POPUP_WIDTH } from "../../../map/utils/getPopupScreenPosition";
import { isMapAlive } from "../../../map/utils/mapSafety";
import { useLiveShipEngine } from "../../../tracking/context/LiveShipContext";
import type { Ship } from "../../../vessels/types/Ship";
import { useMapLayers, type MapEntity } from "../../context/MapLayersContext";
import type { CoastalStation } from "../../types/CoastalStation";
import type { Port } from "../../types/Port";
import { PortPopupContent } from "./PortPopupContent";
import { ShipPopupContent } from "./ShipPopupContent";
import { StationPopupContent } from "./StationPopupContent";

export default function MapItemPopup() {
  const { current: mapRef } = useMap();
  const { selectedEntity, selectEntity, getEntityData } = useMapLayers();
  const { getShipById } = useLiveShipEngine();
  const skipCloseRef = useRef(false);
  const [frozen, setFrozen] = useState<{
    anchor: { lon: number; lat: number };
    entity: MapEntity;
  } | null>(null);

  useEffect(() => {
    if (!selectedEntity) {
      setFrozen(null);
      return;
    }

    if (selectedEntity.category === "ships") {
      const ship =
        getShipById(selectedEntity.id) ??
        getEntityData("ships", selectedEntity.id);
      if (ship) {
        setFrozen({
          anchor: { lon: ship.lon, lat: ship.lat },
          entity: { ...ship },
        });
      }
      return;
    }

    const entity = getEntityData(selectedEntity.category, selectedEntity.id);
    if (entity && "lat" in entity && "lon" in entity) {
      setFrozen({
        anchor: { lon: entity.lon, lat: entity.lat },
        entity,
      });
    }
  }, [selectedEntity, getShipById, getEntityData]);

  const position = usePopupScreenPosition(frozen?.anchor ?? null);

  useEffect(() => {
    if (!selectedEntity) return;

    skipCloseRef.current = true;
    const timer = window.setTimeout(() => {
      skipCloseRef.current = false;
    }, 150);

    const map = mapRef?.getMap();
    if (!isMapAlive(map)) {
      return () => window.clearTimeout(timer);
    }

    const handleMapClick = () => {
      if (skipCloseRef.current) return;
      selectEntity(selectedEntity.category, null);
    };

    map.on("click", handleMapClick);
    return () => {
      window.clearTimeout(timer);
      if (isMapAlive(map)) {
        map.off("click", handleMapClick);
      }
    };
  }, [selectedEntity, mapRef, selectEntity]);

  if (!selectedEntity || !frozen || !position) return null;

  const handleClose = () => selectEntity(selectedEntity.category, null);
  const displayEntity = frozen.entity;

  return (
    <Box
      sx={{
        position: "absolute",
        left: position.left,
        top: position.top,
        width: POPUP_WIDTH,
        zIndex: 10,
        pointerEvents: "auto",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Box
        sx={{
          bgcolor: "#1d1f20",
          borderRadius: 2,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
        }}
      >
        {selectedEntity.category === "ships" && (
          <ShipPopupContent ship={displayEntity as Ship} onClose={handleClose} />
        )}
        {selectedEntity.category === "ports" && (
          <PortPopupContent port={displayEntity as Port} onClose={handleClose} />
        )}
        {selectedEntity.category === "stations" && (
          <StationPopupContent
            station={displayEntity as CoastalStation}
            onClose={handleClose}
          />
        )}
      </Box>
    </Box>
  );
}
