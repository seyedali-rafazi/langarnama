import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl from "maplibre-gl";
import { lazy, Suspense, useRef, type FC, type ReactNode } from "react";
import { Layer, Map, Source } from "react-map-gl/maplibre";
import { useAppSelector } from "../../../app/store/hooks";
import { getMapStyleUrl } from "../config/mapStyles";
import { AccordionGroupProvider } from "../context/AccordionGroupContext";
import { MapToolProvider } from "../context/MapToolContext";
import MapControlBox from "./MapControlBox";
import MapFlatViewEnforcer from "./controllers/MapFlatViewEnforcer";
import MapResizeHandler from "./controllers/MapResizeHandler";
import MapStyleSynchronizer from "./controllers/MapStyleSynchronizer";
import MapNavigator from "./controls/MapNavigator/MapNavigator";
import MapView from "./controls/MapView/MapView";

const MapDrawTools = lazy(() => import("./tools/MapDrawTool/MapDrawTools"));
const ExtraMapTools = lazy(() => import("./tools/ExtraMapTools/ExtraMapTools"));

const ZOOM_BOX_POSITION = "top-left";
const TOOLBAR_POSITION = "top-right";
const MAP_VIEW_POSITION = "bottom-right";

const INITIAL_VIEW_STATE = {
  longitude: 53.5,
  latitude: 29.5,
  zoom: 5,
  pitch: 0,
  bearing: 0,
};

const WORLD_POLYGON = {
  type: "FeatureCollection" as const,
  features: [
    {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          [
            [-180, 90],
            [180, 90],
            [180, -90],
            [-180, -90],
            [-180, 90],
          ],
        ],
      },
    },
  ],
};

interface LangarnamaMapProps {
  children?: ReactNode;
  bottomRightExtra?: ReactNode;
}

const LangarnamaMap: FC<LangarnamaMapProps> = ({
  children,
  bottomRightExtra,
}) => {
  const mapStyleId = useAppSelector((state) => state.settings.mapStyleId);
  const bootMapStyleRef = useRef<string | Record<string, unknown> | null>(null);
  if (bootMapStyleRef.current === null) {
    bootMapStyleRef.current = getMapStyleUrl(mapStyleId);
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Map
        mapLib={maplibregl}
        initialViewState={INITIAL_VIEW_STATE}
        mapStyle={bootMapStyleRef.current as any}
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        maxPitch={0}
        preserveDrawingBuffer={true}
        style={{ width: "100%", height: "100%" }}
      >
        <MapFlatViewEnforcer />
        <MapStyleSynchronizer />
        <MapResizeHandler />

        <Source id="dark-shadow-source" type="geojson" data={WORLD_POLYGON}>
          <Layer
            id="dark-shadow-layer"
            type="fill"
            paint={{
              "fill-color": "rgba(0, 0, 0, 0.2)",
            }}
          />
        </Source>

        <MapToolProvider>
          <AccordionGroupProvider>
            {children}

            <MapControlBox position={ZOOM_BOX_POSITION}>
              <MapNavigator />
            </MapControlBox>

            <MapControlBox position={TOOLBAR_POSITION}>
              <Suspense fallback={null}>
                <MapDrawTools />
              </Suspense>
            </MapControlBox>

            <MapControlBox position={TOOLBAR_POSITION}>
              <Suspense fallback={null}>
                <ExtraMapTools />
              </Suspense>
            </MapControlBox>

            <MapControlBox position={MAP_VIEW_POSITION}>
              {bottomRightExtra}
              <MapView />
            </MapControlBox>
          </AccordionGroupProvider>
        </MapToolProvider>
      </Map>
    </div>
  );
};

export default LangarnamaMap;
