import { Link, useLocation, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { PRODUCTS } from "../data";
import Chevron from "../components/Chevron";

export default function Product() {
  const { id } = useParams();
  const location = useLocation();
  // стрелка «назад» ведёт туда, откуда пришли: с главной (популярные товары) - на главную,
  // из каталога - в каталог
  const state = location.state || {};
  const fromHome = state.from === "/";
  // из каталога - возвращаемся с теми же фильтрами
  const backTo = fromHome ? "/" : state.back || "/catalog";
  const backLabel = fromHome ? "На главную" : "В каталог";
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const p = PRODUCTS.find((x) => String(x.id) === String(id)) || PRODUCTS[0];
  const wished = has(p.id);
  const discount = p.oldPrice
    ? Math.round((1 - p.price / p.oldPrice) * 100)
    : 0;

  return (
    <div className="paper-page">
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link
            to={backTo}
            className="breadcrumbs__home"
            aria-label={backLabel}
          >
            <Chevron />
          </Link>
        </div>
        <h1 className="product-page__title">{p.name}</h1>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="product-page">
            <div className="product-page__media">
              <img src={p.img} alt={p.name} />
            </div>

            <div className="product-page__info">
              <div className="product-page__meta">
                {p.brand} · {p.cat}
                {p.sub && ` · ${p.sub}`}
              </div>
              <div className="product-page__price">
                {discount > 0 && (
                  <span className="product__price-old">
                    {p.oldPrice.toLocaleString("ru-RU")} ₽
                  </span>
                )}
                <span className="product-page__price-value">
                  {p.price.toLocaleString("ru-RU")} ₽
                </span>
                {discount > 0 && (
                  <span className="product__sale-badge">-{discount}%</span>
                )}
              </div>
              {(p.material || p.weight || p.size) && (
                <ul className="product-page__specs">
                  {p.material && (
                    <li>
                      <span>Материал</span>
                      <b>{p.material}</b>
                    </li>
                  )}
                  {p.weight && (
                    <li>
                      <span>Вес</span>
                      <b>{p.weight}</b>
                    </li>
                  )}
                  {p.size && (
                    <li>
                      <span>Размер</span>
                      <b>{p.size}</b>
                    </li>
                  )}
                </ul>
              )}
              <p className="product-page__desc">
                В наличии на складе в Новосибирске - {p.stock} шт. Отгрузка в
                течение 1 рабочего дня, доставка по России. Для сетей и оптовых
                клиентов - отсрочка до 30 дней.
              </p>
              <button className="btn product-page__add" onClick={() => add(p)}>
                Добавить в корзину
              </button>
              <button
                className={`product__more product-page__more${wished ? " is-on" : ""}`}
                onClick={() => toggle(p.id)}
                aria-pressed={wished}
              >
                {wished ? "В избранном" : "В избранное"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
