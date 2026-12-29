import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface AccordionGroupContextValue {
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

const AccordionGroupContext = createContext<AccordionGroupContextValue | null>(
  null
);

export function AccordionGroupProvider({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const value = useMemo(() => ({ openId, setOpenId }), [openId]);

  return (
    <AccordionGroupContext.Provider value={value}>
      {children}
    </AccordionGroupContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAccordionGroupItem(id: string) {
  const group = useContext(AccordionGroupContext);
  const [localExpanded, setLocalExpanded] = useState(false);

  const expanded = group ? group.openId === id : localExpanded;

  const setExpanded = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      if (group) {
        const current = group.openId === id;
        const resolved = typeof next === "function" ? next(current) : next;
        group.setOpenId(resolved ? id : null);
      } else {
        setLocalExpanded(next);
      }
    },
    [group, id]
  );

  return { expanded, setExpanded };
}
