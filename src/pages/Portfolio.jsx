import { Portfolio } from "../components/Sections";
import PageBack from "../components/PageBack";

/** Отдельная страница «Портфолио» (на главной блок остаётся). */
export default function PortfolioPage() {
  return (
    <>
      <PageBack />
      <Portfolio titleTag="h1" />
    </>
  );
}
