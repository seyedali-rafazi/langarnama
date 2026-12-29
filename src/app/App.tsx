import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import WaveLoader from "../shared/components/ui/WaveLoader";
import AppShell from "./AppShell";
import { AppProviders } from "./providers/AppProviders";

const ShipListPage = lazy(
  () => import("../features/vessels/pages/ShipListPage")
);
const ShipDetailPage = lazy(
  () => import("../features/vessels/pages/ShipDetailPage")
);

export default function App() {
  return (
    <AppProviders>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={null} />
          <Route
            path="ship"
            element={
              <Suspense fallback={<WaveLoader label="LOADING REGISTRY" />}>
                <ShipListPage />
              </Suspense>
            }
          />
          <Route
            path="ship/:id"
            element={
              <Suspense fallback={<WaveLoader label="RETRIEVING VESSEL" />}>
                <ShipDetailPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </AppProviders>
  );
}
