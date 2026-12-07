import { Reviews } from "../components/Sections";
import PageBack from "../components/PageBack";

/** Отдельная страница «Отзывы» (на главной блок остаётся). */
export default function ReviewsPage() {
  return (
    <>
      <PageBack />
      <Reviews titleTag="h1" />
    </>
  );
}
