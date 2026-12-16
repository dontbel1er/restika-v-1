import { Link, useParams } from "react-router-dom";
import { CATALOG } from "../catalog-data";
import { CATEGORIES } from "../data";
import Chevron from "../components/Chevron";

/**
 * Раздел каталога: бренды и карточки серий.
 *
 * Структура как на старой версии сайта (restikapro.ru): внутри раздела
 * идут блоки брендов, а в каждом - карточки серий с фотографией.
 * Нажатие на карточку открывает серию с товарами и фильтрами.
 */
export default function Category() {
  const { slug } = useParams();
  const cat = CATALOG[slug];
  const meta = CATEGORIES.find((c) => c.slug === slug);
  // slug раздела из данных каталога (в CATEGORIES его может не быть)
  const slugCat = cat?.slug || meta?.slug || slug;

  if (!cat) {
    return (
      <div className="container page-head">
        <h1>Раздел не найден</h1>
        <Link to="/catalog" className="btn">
          В каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="catalog-page">
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
          <span className="breadcrumbs__sep">›</span>
          <Link to="/catalog" className="breadcrumbs__link">
            Каталог
          </Link>{" "}
          <span className="breadcrumbs__sep">›</span>
          <span>{cat.name}</span>
        </div>
        <h1>{cat.name}</h1>
        <p>
          {cat.count.toLocaleString("ru-RU")} позиций. Выберите серию - внутри
          найдёте карточки товаров, цены и фильтры.
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          {cat.groups.map((g) => (
            <div className="catgroup" key={g.slug || g.series[0].slug}>
              {g.name && <h2 className="catgroup__title">{g.name}</h2>}
              <div className="catgroup__grid">
                {g.series.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/catalog/${slugCat}/${s.slug}`}
                    className="catcard"
                  >
                    <span className="catcard__media">
                      {s.img ? (
                        <img
                          src={s.img}
                          alt=""
                          loading="lazy"
                          onError={(e) => {
                            // если фото не загрузилось - карточка остаётся чистой
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="catcard__noimg" aria-hidden="true" />
                      )}
                    </span>
                    <span className="catcard__body">
                      <span className="catcard__name">{s.name}</span>
                      <span className="catcard__count">
                        {s.count > 0
                          ? `${s.count} ${plural(s.count, "товар", "товара", "товаров")}`
                          : "скоро"}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Русское склонение: 1 товар, 2 товара, 5 товаров. */
function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
