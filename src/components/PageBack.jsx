import { Link } from "react-router-dom";
import Chevron from "../components/Chevron";

/** Общая шапка страницы: стрелка «назад» на главную. */
export default function PageBack() {
  return (
    <div className="container page-head">
      <div className="breadcrumbs">
        <Link to="/" className="breadcrumbs__home" aria-label="На главную">
          <Chevron />
        </Link>
      </div>
    </div>
  );
}
