import { useState } from "react";
import CallbackModal from "./CallbackModal";

/** Правка №1: ссылки на мессенджеры перенесены из шапки в блок «Контакты». */
const WA = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.5-.3.3c-.1.1-.2.3 0 .5.1.2.7 1.2 1.5 2 1 .9 1.9 1.2 2.2 1.3.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l2 1c.2.1.4.2.4.3.1.1.1.6-.1 1.2z" />
  </svg>
);
const TG = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.7.8l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.4-4.8L18.4 6c.4-.3-.1-.5-.6-.2L6.7 12.9l-4.6-1.5c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.6 1.3z" />
  </svg>
);
const MAIL = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 8 8-5H4l8 5z" />
  </svg>
);
const PHONE = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z" />
  </svg>
);

export default function Contacts({ titleTag: Title = "h2" }) {
  const [modal, setModal] = useState(false);
  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="contacts">
          <div>
            <span className="eyebrow">Связаться</span>
            <Title
              style={{ fontSize: "clamp(26px,2.6vw,36px)", fontWeight: 500 }}
            >
              Контакты
            </Title>

            <div className="contacts__phones">
              <a className="contacts__phone" href="tel:+73832645004">
                {PHONE}+7 383 264 5004
              </a>
              <a className="contacts__phone" href="tel:+79398225208">
                {PHONE}+7 939 822 5208
              </a>
            </div>

            <div className="contacts__line" />

            <div className="contacts__rows">
              <div>
                Почта:{" "}
                <a href="mailto:info@restikapro.ru">info@restikapro.ru</a>
              </div>
              <div>
                Telegram:{" "}
                <a
                  href="https://t.me/RestiKapro"
                  target="_blank"
                  rel="noreferrer"
                >
                  @RestiKapro
                </a>
              </div>
              <div>
                Адрес: Новосибирск, ул. Некрасова, 39 · шоурум, пн-сб
                10:00-19:00
              </div>
            </div>

            <div className="social">
              <a
                className="social--wa"
                href="https://wa.me/message/KZUVA5TH7UQPA1"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                {WA}
              </a>
              <a
                className="social--tg"
                href="https://t.me/RestiKapro"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
              >
                {TG}
              </a>
              <a
                className="social--mail"
                href="mailto:info@restikapro.ru"
                aria-label="Написать на почту"
              >
                {MAIL}
              </a>
            </div>

            <div className="contacts__actions">
              <button className="btn" onClick={() => setModal(true)}>
                Запросить обратную связь
              </button>
            </div>
          </div>

          <div className="contacts__map">
            <img
              src="/img/68ae8eaa90abe2fd7be1cb03_map.jpg"
              alt="Карта: офис Restika в Новосибирске"
            />
          </div>
        </div>
        {modal && <CallbackModal onClose={() => setModal(false)} />}
      </div>
    </section>
  );
}
