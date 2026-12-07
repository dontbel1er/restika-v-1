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
    <>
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
        <h1 style={{ fontSize: 28, maxWidth: 820 }}>{p.name}</h1>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 48,
              alignItems: "start",
            }}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: 40,
                display: "grid",
                placeItems: "center",
                minHeight: 420,
              }}
            >
              <img
                src={p.img}
                alt={p.name}
                style={{ maxHeight: 340, mixBlendMode: "multiply" }}
              />
            </div>

            <div style={{ background: "#fff", borderRadius: 12, padding: 32 }}>
              <div style={{ fontSize: 12, color: "#999" }}>
                {p.brand} · {p.cat}
              </div>
              <div
                style={{ fontSize: 28, fontWeight: 600, margin: "10px 0 18px" }}
              >
                {discount > 0 && (
                  <span className="product__price-old">
                    {p.oldPrice.toLocaleString("ru-RU")} ₽
                  </span>
                )}
                {p.price.toLocaleString("ru-RU")} ₽
                {discount > 0 && (
                  <span className="product__sale-badge">-{discount}%</span>
                )}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#707070",
                  lineHeight: 1.7,
                  marginBottom: 22,
                }}
              >
                В наличии на складе в Новосибирске - {p.stock} шт. Отгрузка в
                течение 1 рабочего дня, доставка по России. Для сетей и оптовых
                клиентов - отсрочка до 30 дней.
              </div>
              <button
                className="btn"
                onClick={() => add(p)}
                style={{ width: "100%" }}
              >
                Добавить в корзину
              </button>
              <button
                className={`product__more${wished ? " is-on" : ""}`}
                onClick={() => toggle(p.id)}
                aria-pressed={wished}
                style={{ width: "100%", marginTop: 10 }}
              >
                {wished ? "В избранном" : "В избранное"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
