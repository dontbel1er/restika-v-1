import Contacts from "../components/Contacts";
import PageBack from "../components/PageBack";

/** Отдельная страница «Контакты» (на главной блок остаётся). */
export default function ContactsPage() {
  return (
    <>
      <PageBack />
      <Contacts titleTag="h1" />
    </>
  );
}
