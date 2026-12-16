import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PORTFOLIO_TABS, PORTFOLIO_ITEMS } from "../portfolio-data";
import Chevron from "../components/Chevron";

/**
 * Портфолио - реализованные проекты.
 *
 * Образец - restochef.ru/portfolio/: вкладки-фильтры по типу заведения
 * и сетка карточек, где фото занимает всю плитку, а поверх - тип
 * заведения мелким шрифтом и название крупно.
 */
export default function PortfolioPage() {
  // вкладка «Все проекты» - значение all
  const [tab, setTab] = useState("all");

  const items = useMemo(() => {
    if (tab === "all") return PORTFOLIO_ITEMS;
    return PORTFOLIO_ITEMS.filter((i) => i.section === tab);
  }, [tab]);

  return (
    <div className="portfolio-page">
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>Портфолио</h1>
        <p>
          Реализованные проекты: оснащение ресторанов, баров, отелей и кафе.
          Выберите тип заведения, чтобы посмотреть похожие работы.
        </p>
      </div>

      {/* вкладки-фильтры по типу заведения */}
      <div className="container">
        <div className="pftabs" role="tablist" aria-label="Тип заведения">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "all"}
            className={`pftab${tab === "all" ? " is-active" : ""}`}
            onClick={() => setTab("all")}
          >
            Все проекты
          </button>
          {PORTFOLIO_TABS.map((t) => (
            <button
              key={t.name}
              type="button"
              role="tab"
              aria-selected={tab === t.name}
              className={`pftab${tab === t.name ? " is-active" : ""}`}
              onClick={() => setTab(t.name)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <section className="section section--tight">
        <div className="container">
          {items.length === 0 ? (
            <div className="cart__empty">
              <h3>Проектов этого типа пока нет</h3>
              <p>Посмотрите другие типы заведений или все проекты.</p>
              <button className="btn" onClick={() => setTab("all")}>
                Все проекты
              </button>
            </div>
          ) : (
            <div className="pfgrid">
              {items.map((p) => (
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
                      {p.section && (
                        <span className="pfcard__section">{p.section}</span>
                      )}
                      <span className="pfcard__title">{p.title}</span>
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
