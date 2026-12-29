import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useControl, type ControlPosition } from "react-map-gl/maplibre";

interface Margin {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

class ControlBoxHandler {
  private _position: ControlPosition;
  private _margin: Margin;
  private _container: HTMLElement | null = null;

  constructor(position: ControlPosition, margin: Margin) {
    this._position = position;
    this._margin = margin;
  }

  onAdd() {
    this._container = document.createElement("div");
    this._container.className = "maplibregl-ctrl mapboxgl-ctrl";

    const { top, bottom, left, right } = this._margin;
    const marginStyles: Record<string, string> = {
      "top-left": `margin: ${top}px 0 0 ${left}px;`,
      "top-right": `margin: ${top}px ${right}px 0 0;`,
      "bottom-left": `margin: 0 0 ${bottom}px ${left}px;`,
      "bottom-right": `margin: 0 ${right}px ${bottom}px 0;`,
    };

    this._container.style.cssText = `
      background: transparent;
      border: none;
      box-shadow: none;
      padding: 0;
      ${marginStyles[this._position] ?? "margin: 10px;"}
    `;

    return this._container;
  }

  onRemove() {
    if (this._container?.parentNode) {
      this._container.parentNode.removeChild(this._container);
    }
  }

  getDefaultPosition() {
    return this._position;
  }

  getContainer() {
    return this._container;
  }
}

export default function MapControlBox({
  position = "top-right",
  margin = { top: 10, bottom: 10, left: 10, right: 10 },
  children,
}: {
  position?: ControlPosition;
  margin?: Margin;
  children?: ReactNode;
}) {
  const controlRef = useRef<ControlBoxHandler | null>(null);
  const [container, setContainer] = useState<HTMLElement | null>(null);

  if (!controlRef.current) {
    controlRef.current = new ControlBoxHandler(position, margin);
  }

  useControl(() => controlRef.current as any, { position });

  useEffect(() => {
    const ctrl = controlRef.current;
    if (ctrl) {
      setContainer(ctrl.getContainer());
    }
  }, []);

  if (!container) return null;

  return createPortal(children, container);
}
