import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type ActiveTool = string | null;

interface MapToolContextValue {
  activeTool: ActiveTool;
  setActiveTool: Dispatch<SetStateAction<ActiveTool>>;
}

const MapToolContext = createContext<MapToolContextValue>({
  activeTool: null,
  setActiveTool: () => {},
});

export function MapToolProvider({ children }: { children: ReactNode }) {
  const [activeTool, setActiveTool] = useState<ActiveTool>(null);

  const value = useMemo(() => ({ activeTool, setActiveTool }), [activeTool]);

  return (
    <MapToolContext.Provider value={value}>{children}</MapToolContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMapTool() {
  return useContext(MapToolContext);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExclusiveTool(
  id: string
): [boolean, Dispatch<SetStateAction<boolean>>] {
  const { activeTool, setActiveTool } = useContext(MapToolContext);
  const isActive = activeTool === id;

  const setIsActive = useCallback<Dispatch<SetStateAction<boolean>>>(
    (action) => {
      setActiveTool((prev) => {
        const currentlyActive = prev === id;
        const next =
          typeof action === "function"
            ? (action as (p: boolean) => boolean)(currentlyActive)
            : action;
        if (next) return id;
        return currentlyActive ? null : prev;
      });
    },
    [id, setActiveTool]
  );

  return [isActive, setIsActive];
}

// eslint-disable-next-line react-refresh/only-export-components
export function isDrawToolActive(tool: ActiveTool) {
  return tool === "marker" || tool === "line" || tool === "freedraw";
}
