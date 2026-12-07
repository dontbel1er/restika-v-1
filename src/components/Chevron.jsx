/**
 * Стрелка-шеврон влево (возврат на главную). Используется в хлебных крошках вместо текста
 * «Главная» - ведёт на главную страницу. Цвет фирменный (#C4501E).
 */
export default function Chevron({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 4.5 7.5 12 15 19.5" />
    </svg>
  );
}
