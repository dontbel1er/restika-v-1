import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PORTFOLIO_ITEMS } from "../portfolio-data";
import { PRODUCTS } from "../data";
import Chevron from "../components/Chevron";

/**
 * Страница проекта - макет по образцу restochef.ru/portfolio/<проект>/.
 *
 * Структура образца: описание, «Сфера» и «Карта», кнопки заказа
 * и сообщения, фотогалерея, товары проекта по вкладкам.
 * Оформление здесь своё - в стиле сайта Restika.
 */
export default function PortfolioProject() {
  const { slug } = useParams();
  const item = PORTFOLIO_ITEMS.find((i) => i.slug === slug);

  // вкладка раздела товаров: "all" - все
  const [tab, setTab] = useState("all");
  // индекс открытой фотографии в галерее
  const [shot, setShot] = useState(-1);

  if (!item) {
    return (
      <div className="container page-head">
        <h1>Проект не найден</h1>
        <Link to="/portfolio" className="btn">
          В портфолио
        </Link>
      </div>
    );
  }

  // товары проекта: в прототипе показываем подборку из общего каталога
  const goods = PRODUCTS.filter((p) => p.stock > 0);
  const visible = tab === "all" ? goods : goods.filter((p) => p.cat === tab);
  const tabs = [...new Set(goods.map((p) => p.cat))];

  // соседние проекты того же типа - быстрый переход между работами
  const siblings = PORTFOLIO_ITEMS.filter(
    (i) => i.section === item.section && i.slug !== item.slug,
  ).slice(0, 6);

  const photos = item.photos?.length ? item.photos : [item.img];

  return (
    <div className="portfolio-page">
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/portfolio" className="breadcrumbs__home" aria-label="В портфолио">
            <Chevron />
          </Link>
          <span className="breadcrumbs__sep">›</span>
          <Link to="/portfolio" className="breadcrumbs__link">
            Портфолио
          </Link>
          <span className="breadcrumbs__sep">›</span>
          <span className="breadcrumbs__link">{item.section}</span>
        </div>
        <h1 className="pfproject__title">{item.title}</h1>
      </div>

      {/* ---------- обложка: описание, свойства, кнопки и большое фото ---------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="pfproject__top">
            <div className="pfproject__info">
              <p className="pfproject__text">{item.description}</p>

              <dl className="pfproject__props">
                <div className="pfproject__prop">
                  <dt>Сфера</dt>
                  <dd>{item.sphere || item.section}</dd>
                </div>
                {item.coords && (
                  <div className="pfproject__prop">
                    <dt>Карта</dt>
                    <dd>{item.coords}</dd>
                  </div>
                )}
                {item.city && (
                  <div className="pfproject__prop">
                    <dt>Город</dt>
                    <dd>{item.city}</dd>
                  </div>
                )}
              </dl>

              <div className="pfproject__actions">
                <Link to="/contacts" className="btn">
                  Заказать проект
                </Link>
                <Link to="/contacts" className="btn btn--ghost">
                  Написать сообщение
                </Link>
              </div>
            </div>

            <div className="pfproject__hero">
              <img src={photos[0]} alt={item.title} />
            </div>
          </div>

          {/* ---------- фотогалерея ---------- */}
          {photos.length > 1 && (
            <>
              <h2 className="pfproject__more">Фотогалерея</h2>
              <div className="pfgallery">
                {photos.slice(1).map((src, i) => (
                  <button
                    type="button"
                    className="pfgallery__item"
                    key={src + i}
                    onClick={() => setShot(i + 1)}
                    aria-label={`Фото ${i + 2}`}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ---------- товары проекта ---------- */}
          <h2 className="pfproject__more">Товары</h2>
          <div className="pftabs pftabs--sm">
            <button
              type="button"
              className={`pftab${tab === "all" ? " is-active" : ""}`}
              onClick={() => setTab("all")}
            >
              Все {goods.length}
            </button>
            {tabs.map((t) => (
              <button
                type="button"
                key={t}
                className={`pftab${tab === t ? " is-active" : ""}`}
                onClick={() => setTab(t)}
              >
                {t} {goods.filter((p) => p.cat === t).length}
              </button>
            ))}
          </div>
          <div className="pfgoods">
            {visible.slice(0, 8).map((p) => (
              <article className="pfgood" key={p.id}>
                <span className="pfgood__media">
                  <img src={p.img} alt="" loading="lazy" />
                </span>
                <span className="pfgood__body">
                  <span className="pfgood__name">{p.name}</span>
                  <span className="pfgood__brand">{p.brand}</span>
                  <span className="pfgood__price">
                    {p.price.toLocaleString("ru-RU")} ₽
                  </span>
                </span>
              </article>
            ))}
          </div>

          {/* ---------- другие проекты ---------- */}
          {siblings.length > 0 && (
            <>
              <h2 className="pfproject__more">
                Другие проекты: {item.section}
              </h2>
              <div className="pfgrid pfgrid--small">
                {siblings.map((p) => (
                  <article className="pfcard" key={p.slug}>
                    <Link
                      to={`/portfolio/${p.slug}`}
                      className="pfcard__link"
                      aria-label={p.title}
                    >
                      <span className="pfcard__media">
                        <img src={p.img} alt="" loading="lazy" />
                      </span>
                      <span className="pfcard__text">
                        <span className="pfcard__title">{p.title}</span>
                      </span>
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ---------- просмотрщик фотографии ---------- */}
      {shot > 0 && (
        <div
          className="pfshot"
          role="dialog"
          aria-label="Просмотр фотографии"
          onClick={() => setShot(-1)}
        >
          <img src={photos[shot]} alt={item.title} />
          <button
            type="button"
            className="pfshot__close"
            onClick={() => setShot(-1)}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
