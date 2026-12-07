import { News } from "../components/Sections";
import PageBack from "../components/PageBack";

/** Отдельный раздел «Новости» (с главной убран). */
export default function NewsPage() {
  return (
    <>
      <PageBack />
      <News titleTag="h1" />
    </>
  );
}
