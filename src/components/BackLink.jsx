import { useLocation, useNavigate } from "react-router-dom";
import Chevron from "./Chevron";

/**
 * Стрелка «назад» в хлебных крошках.
 *
 * Возвращает на предыдущую страницу, а не на главную. Если открыли
 * страницу напрямую (в истории браузера её нет), уводим на главную.
 *
 * React Router хранит в `window.history.state.idx` номер записи внутри
 * приложения: 0 - это первая запись, возвращаться некуда.
 */
export default function BackLink({ fallback = "/", label = "Назад" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => {
    const idx = window.history.state?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback);
  };

  return (
    <button
      type="button"
      className="breadcrumbs__home"
      onClick={goBack}
      aria-label={label}
      title={label}
      data-back={location.pathname}
    >
      <Chevron />
    </button>
  );
}
