import { createContext, useContext, type ReactNode } from "react";

export const COLLAPSED_WIDTH = 72;
export const EXPANDED_WIDTH = 360;
export const PANEL_WIDTH = EXPANDED_WIDTH - COLLAPSED_WIDTH;

export interface SidebarItemConfig {
  id: string;
  textButton: string;
  position?: "top" | "bottom";
  navigate?: string;
  renderPanel?: () => ReactNode;
  icon: ReactNode;
}

export interface SidebarContextValue {
  isExpanded: boolean;
  sidebarWidth: number;
  activeComponentId: string | null;
  openSidebar: (id: string) => void;
  closeSidebar: () => void;
  toggleSidebar: (id: string) => void;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
