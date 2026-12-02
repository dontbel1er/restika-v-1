import { Link } from 'react-router-dom'
import { SUBCATEGORIES } from '../data'
import { usePWA } from '../hooks/usePWA'

const BUILD_ID = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev'

export default function Footer() {
  const year = new Date().getFullYear()
  const { installPrompt, installed, install } = usePWA()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <div className="footer__brand">
              <img src="/img/68ae8d74b8400cbb6c01dac4_Restica_logo.svg" alt="Restika" />
            </div>
            <p className="footer__about">
              Поставка посуды, оборудования и инвентаря для ресторанов, отелей и кейтеринга.
              Официальный дистрибьютор 40+ брендов, отгрузка со склада в Новосибирске за 1 день.
            </p>
          </div>

          <div>
            <h4>Каталог</h4>
            <ul>
              {SUBCATEGORIES.slice(0, 6).map((c) => (
                <li key={c}>
                  <Link to={`/catalog?q=${encodeURIComponent(c)}`}>{c}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Покупателям</h4>
            <ul>
              <li><Link to="/catalog">Весь каталог</Link></li>
              <li><Link to="/#faq">Доставка и оплата</Link></li>
              <li><Link to="/#faq">Возврат и гарантия</Link></li>
              <li><Link to="/#faq">Оптовым клиентам и сетям</Link></li>
              <li><Link to="/#faq">Документы и реквизиты</Link></li>
              <li><Link to="/cart">Корзина</Link></li>
              <li>
                {installPrompt && !installed ? (
                  <button
                    onClick={install}
                    style={{ border: 0, background: 'none', color: '#fff', padding: 0, fontSize: 13, textDecoration: 'underline' }}
                  >
                    Установить приложение
                  </button>
                ) : (
                  <span style={{ fontSize: 13, color: 'rgba(255,255,255,.88)' }}>
                    {installed ? 'Приложение установлено' : 'Работает офлайн'}
                  </span>
                )}
              </li>
              <li>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,.72)' }}>
                  iPhone: «Поделиться» → «На экран „Домой“»
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4>Контакты</h4>
            <div className="footer__contacts">
              <a href="tel:+73832645004">+7 383 264 5004</a>
              <a href="tel:+79398225208">+7 939 822 5208</a>
              <a href="mailto:info@restikapro.ru">info@restikapro.ru</a>
              <a href="https://wa.me/message/KZUVA5TH7UQPA1" target="_blank" rel="noreferrer">WhatsApp</a>
              <a href="https://t.me/RestiKapro" target="_blank" rel="noreferrer">Telegram @RestiKapro</a>
              <span>Новосибирск, ул. Некрасова, 39</span>
              <span>Пн–Сб, 10:00–19:00</span>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            © {year} Restika. Использование материалов сайта разрешено только при наличии активной ссылки на источник.
          </span>
          <nav>
            <Link to="/#faq">Публичная оферта</Link>
            <Link to="/#faq">Политика конфиденциальности</Link>
            <Link to="/#faq">Реквизиты</Link>
          </nav>
          <div className="footer__pay">
            <span>МИР</span><span>Visa</span><span>Mastercard</span><span>СБП</span><span>Счёт для юрлиц</span>
          </div>
        </div>
        <div className="footer__build" title="Версия прототипа">Сборка {BUILD_ID}</div>
      </div>
    </footer>
  )
}
