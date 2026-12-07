/**
 * Иконка «candy box» - сетка 3x3 из точек из набора menu icons.
 * Цвет наследуется (currentColor).
 */
export default function CandyBoxIcon({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      {[
        [2.4, 2.4],
        [8, 2.4],
        [13.6, 2.4],
        [2.4, 8],
        [8, 8],
        [13.6, 8],
        [2.4, 13.6],
        [8, 13.6],
        [13.6, 13.6],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.9" />
      ))}
    </svg>
  );
}
