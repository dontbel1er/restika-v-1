import { Link } from "react-router-dom";
import { SUBCATEGORIES } from "../data";
import { usePWA } from "../hooks/usePWA";

const ICON = {
  phone: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.4 3.5h2.9l1.5 3.9-2 1.4a12.4 12.4 0 0 0 6.4 6.4l1.4-2 3.9 1.5v2.9a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2z" />
    </svg>
  ),
  mail: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
  pin: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  ),
  clock: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  ),
};

export default function Footer() {
  const year = new Date().getFullYear();
  const { installPrompt, installed, install } = usePWA();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <div className="footer__brand">
              <img
                src="/img/68ae8d74b8400cbb6c01dac4_Restica_logo.svg"
                alt="Restika"
              />
            </div>
            <p className="footer__about">
              Поставка посуды, оборудования и инвентаря для ресторанов, отелей и
              кейтеринга. Официальный дистрибьютор 40+ брендов, отгрузка со
              склада за 1 день.
            </p>
          </div>

          <div>
            <h4>Каталог</h4>
            <ul>
              {SUBCATEGORIES.slice(0, 5).map((c) => (
                <li key={c}>
                  <Link to={`/catalog?q=${encodeURIComponent(c)}`}>{c}</Link>
                </li>
              ))}
              <li>
                <Link to="/catalog">Весь каталог</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Информация</h4>
            <ul>
              <li>
                <Link to="/#faq">Доставка и оплата</Link>
              </li>
              <li>
                <Link to="/#faq">Возврат и гарантия</Link>
              </li>
              <li>
                <Link to="/#faq">Оптовым клиентам</Link>
              </li>
              <li>
                <Link to="/#faq">Документы и реквизиты</Link>
              </li>
              <li>
                {installPrompt && !installed ? (
                  <button className="footer__install" onClick={install}>
                    Установить приложение
                  </button>
                ) : (
                  <span className="footer__offline">Работает офлайн</span>
                )}
              </li>
            </ul>
          </div>

          <div>
            <h4>Контакты</h4>
            <ul className="footer__contacts">
              <li>
                <a href="tel:+73832645004">
                  {ICON.phone}
                  +7 383 264 5004
                </a>
              </li>
              <li>
                <a href="tel:+79398225208">
                  {ICON.phone}
                  +7 939 822 5208
                </a>
              </li>
              <li>
                <a href="mailto:info@restikapro.ru">
                  {ICON.mail}
                  info@restikapro.ru
                </a>
              </li>
              <li>
                {ICON.pin}
                Новосибирск, ул. Некрасова, 39
              </li>
              <li>
                {ICON.clock}
                Пн-Сб, 10:00-19:00
              </li>
            </ul>
            <div className="footer__social">
              <a
                href="https://wa.me/message/KZUVA5TH7UQPA1"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                WA
              </a>
              <a
                href="https://t.me/RestiKapro"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
              >
                TG
              </a>
              <a
                href="mailto:info@restikapro.ru"
                aria-label="Написать на почту"
              >
                MAIL
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <div className="footer__copy">
            <span>
              © {year} ООО «Рестика». ОГРН 1235400016048, ИНН 5406830964, КПП
              540601001
            </span>
          </div>
          <div className="footer__pay">
            <span>МИР</span>
            <span>Visa</span>
            <span>Mastercard</span>
            <span>СБП</span>
          </div>
          <nav>
            <Link to="/#faq">Публичная оферта</Link>
            <Link to="/#faq">Политика конфиденциальности</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
