import { useState } from "react";
import { FAQ } from "../data";

/** Правка №16: добавлен FAQ (по желанию). */
export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">Вопросы и ответы</span>
          <h2>FAQ</h2>
          <p>
            Коротко о заказах, сроках, оплате и гарантии. Не нашли ответ -
            напишите менеджеру.
          </p>
        </div>

        <div className="faq">
          {FAQ.map((f, i) => (
            <div
              className={`faq__item${open === i ? " is-open" : ""}`}
              key={f.q}
            >
              <button
                className="faq__q"
                onClick={() => setOpen(open === i ? -1 : i)}
                aria-expanded={open === i}
              >
                {f.q}
                <i>+</i>
              </button>
              {open === i && <div className="faq__a">{f.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
