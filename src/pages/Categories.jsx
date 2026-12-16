import { Link } from "react-router-dom";
import { CATEGORIES } from "../data";
import { CATALOG } from "../catalog-data";
import Chevron from "../components/Chevron";

/**
 * Каталог разделов: карточки категорий (столовые приборы, фарфор и т.д.).
 *
 * Открывается кликом по кнопке «Каталог» в шапке. Выбор категории
 * из выпадающего списка сразу ведёт в нужный раздел.
 */
/** Фото раздела - реальное фото одной из его серий. */
function coverOf(slug) {
  const cat = CATALOG[slug];
  if (!cat) return null;
  for (const g of cat.groups) {
    for (const s of g.series) {
      if (s.img) return s.img;
    }
  }
  return null;
}

export default function Categories() {
  return (
    <div className="catalog-page">
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>Каталог</h1>
        <p>
          Выберите раздел: фарфор и керамика, стекло, столовые приборы,
          сервировка, барный и кухонный инвентарь, оборудование и химия.
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="catcards">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to={`/catalog/${c.slug}`}
                className="catcard catcard--big"
              >
                <span className="catcard__media">
                  {coverOf(c.slug) || c.img ? (
                    <img
                      src={coverOf(c.slug) || c.img}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="catcard__noimg" aria-hidden="true" />
                  )}
                </span>
                <span className="catcard__body">
                  <span className="catcard__name">{c.title}</span>
                  <span className="catcard__count">
                    {c.count.toLocaleString("ru-RU")} товаров
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
