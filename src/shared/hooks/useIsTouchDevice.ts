import { useEffect, useState } from "react";

interface LegacyNavigator extends Navigator {
  msMaxTouchPoints?: number;
}

export default function useIsTouchDevice(): boolean {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const nav = navigator as LegacyNavigator;
    setIsTouchDevice(
      "ontouchstart" in window ||
        nav.maxTouchPoints > 0 ||
        (nav.msMaxTouchPoints ?? 0) > 0
    );
  }, []);

  return isTouchDevice;
}
