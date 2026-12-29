import { CssBaseline, ThemeProvider } from "@mui/material";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { MapLayersProvider } from "../../features/layers/context/MapLayersContext";
import { LiveShipProvider } from "../../features/tracking/context/LiveShipContext";
import { WakesProvider } from "../../features/tracking/context/WakesContext";
import { WatchlistProvider } from "../../features/vessels/context/WatchlistContext";
import { SidebarProvider } from "../../shared/components/layout/SidebarProvider";
import { queryClient } from "../../shared/services/queryClient";
import { sidebarConfig } from "../config/sidebarConfig";
import { appTheme } from "../config/theme";
import { store } from "../store";

function DomainProviders({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isMapActive = location.pathname === "/";

  return (
    <LiveShipProvider active={isMapActive}>
      <WakesProvider>
        <MapLayersProvider>
          <WatchlistProvider>
            <SidebarProvider config={sidebarConfig}>{children}</SidebarProvider>
          </WatchlistProvider>
        </MapLayersProvider>
      </WakesProvider>
    </LiveShipProvider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <CssBaseline />
      <ThemeProvider theme={appTheme}>
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <DomainProviders>{children}</DomainProviders>
          </QueryClientProvider>
        </Provider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
