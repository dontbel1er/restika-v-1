import { useEffect, useState } from "react";

/** Режим вёрстки по CSS-ширине вьюпорта (не по типу устройства). */
export function useViewportMode() {
  const [mode, setMode] = useState(() => getMode(window.innerWidth));

  useEffect(() => {
    const onResize = () => setMode(getMode(window.innerWidth));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return mode;
}

function getMode(w) {
  if (w <= 760) return { key: "mobile", label: "мобилка", width: w };
  if (w <= 1100) return { key: "tablet", label: "планшет", width: w };
  return { key: "desktop", label: "десктоп", width: w };
}
