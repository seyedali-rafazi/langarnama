import DirectionsBoat from "@mui/icons-material/DirectionsBoat";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import Layers from "@mui/icons-material/Layers";
import Settings from "@mui/icons-material/Settings";
import Timeline from "@mui/icons-material/Timeline";
import { lazy } from "react";
import type { SidebarItemConfig } from "../../shared/components/layout/SidebarContext";

const LayersPanel = lazy(
  () => import("../../features/layers/components/LayersPanel/LayersPanel")
);
const WakesPanel = lazy(
  () => import("../../features/tracking/components/WakesPanel")
);
const SettingsPanel = lazy(
  () => import("../../features/settings/components/SettingsPanel")
);

export const sidebarConfig: SidebarItemConfig[] = [
  {
    id: "home",
    textButton: "Home",
    position: "top",
    navigate: "/",
    icon: <HomeOutlined />,
  },
  {
    id: "ship",
    textButton: "Ships",
    position: "top",
    navigate: "/ship",
    icon: <DirectionsBoat />,
  },
  {
    id: "layers",
    textButton: "Layers",
    position: "top",
    renderPanel: () => <LayersPanel />,
    icon: <Layers />,
  },
  {
    id: "wakes",
    textButton: "Wakes",
    position: "top",
    renderPanel: () => <WakesPanel />,
    icon: <Timeline />,
  },
  {
    id: "setting",
    textButton: "Setting",
    renderPanel: () => <SettingsPanel />,
    position: "bottom",
    icon: <Settings />,
  },
];
