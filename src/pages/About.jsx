import About from "../components/About";
import PageBack from "../components/PageBack";

/** Отдельная страница «О нас» (на главной блок остаётся). */
export default function AboutPage() {
  return (
    <>
      <PageBack />
      <About titleTag="h1" />
    </>
  );
}
