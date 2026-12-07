import { Projects } from "../components/Sections";
import PageBack from "../components/PageBack";

/** Отдельная страница «Проекты» (на главной блок остаётся). */
export default function ProjectsPage() {
  return (
    <>
      <PageBack />
      <Projects titleTag="h1" />
    </>
  );
}
