import { useEffect, useRef, useState } from "react";

/**
 * Ползунок диапазона с двумя «ушами» (min/max).
 * Используется в фильтре «Вес»: рядом с ползунком стоят числовые поля
 * диапазона, вся строка получается компактной.
 */
export default function RangeSlider({
  min = 0,
  max = 10,
  step = 0.1,
  value = [min, max],
  onChange,
  label = "Диапазон",
  format = (v) => String(v),
}) {
  const [lo, hi] = value;
  const trackRef = useRef(null);
  const valueRef = useRef([lo, hi]);
  valueRef.current = [lo, hi];

  const [dragging, setDragging] = useState(null);

  const pct = (v) => ((v - min) / (max - min || 1)) * 100;

  const valueAt = (clientX) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return min;
    const ratio = (clientX - rect.left) / rect.width;
    const raw = min + Math.min(1, Math.max(0, ratio)) * (max - min);
    const snapped = Math.round(raw / step) * step;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(4));
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const v = valueAt(e.clientX);
      const [l, h] = valueRef.current;
      if (dragging === "lo") onChange([Math.min(v, h), h]);
      else onChange([l, Math.max(v, l)]);
    };
    const up = () => setDragging(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging, min, max, step]);

  // клик по дорожке - двигаем ближайшее «ухо»
  const onTrackDown = (e) => {
    const v = valueAt(e.clientX);
    const [l, h] = valueRef.current;
    if (Math.abs(v - l) <= Math.abs(v - h)) {
      onChange([Math.min(v, h), h]);
      setDragging("lo");
    } else {
      onChange([l, Math.max(v, l)]);
      setDragging("hi");
    }
  };

  const keyStep = (which) => (e) => {
    const delta =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? step
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -step
          : 0;
    if (!delta) return;
    e.preventDefault();
    const [l, h] = valueRef.current;
    if (which === "lo") onChange([Math.min(l + delta, h), h]);
    else onChange([l, Math.max(h + delta, l)]);
  };

  return (
    <div className="rs">
      <div className="rs__track" onPointerDown={onTrackDown} />
      <div
        className="rs__fill"
        style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
      />
      <button
        type="button"
        className="rs__thumb"
        style={{ left: `${pct(lo)}%` }}
        onPointerDown={(e) => {
          e.preventDefault();
          setDragging("lo");
        }}
        onKeyDown={keyStep("lo")}
        role="slider"
        aria-label={`${label}: минимум`}
        aria-valuemin={min}
        aria-valuemax={hi}
        aria-valuenow={lo}
        aria-valuetext={format(lo)}
      />
      <button
        type="button"
        className="rs__thumb"
        style={{ left: `${pct(hi)}%` }}
        onPointerDown={(e) => {
          e.preventDefault();
          setDragging("hi");
        }}
        onKeyDown={keyStep("hi")}
        role="slider"
        aria-label={`${label}: максимум`}
        aria-valuemin={lo}
        aria-valuemax={max}
        aria-valuenow={hi}
        aria-valuetext={format(hi)}
      />
    </div>
  );
}
