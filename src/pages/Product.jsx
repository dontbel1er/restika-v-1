import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { PRODUCTS } from "../data";
import Chevron from "../components/Chevron";

const LOUPE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 21 21" strokeLinecap="round" />
    <path d="M10.5 7.5v6M7.5 10.5h6" strokeLinecap="round" />
  </svg>
);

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

  // просмотр фото: открыть на весь экран и приблизить
  const [zoom, setZoom] = useState(false);
  const [magnified, setMagnified] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef(null);
  const moved = useRef(false);

  const closeZoom = () => {
    setZoom(false);
    setMagnified(false);
    setPos({ x: 0, y: 0 });
    drag.current = null;
  };

  const toggleMagnify = () => {
    setMagnified((v) => !v);
    setPos({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeZoom();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [zoom]);

  const onPointerDown = (e) => {
    if (!magnified) return;
    e.preventDefault();
    moved.current = false;
    drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    if (
      Math.abs(e.clientX - drag.current.x - pos.x) > 3 ||
      Math.abs(e.clientY - drag.current.y - pos.y) > 3
    ) {
      moved.current = true;
    }
    setPos({
      x: e.clientX - drag.current.x,
      y: e.clientY - drag.current.y,
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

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
              <button
                type="button"
                className="product-page__photo"
                onClick={() => setZoom(true)}
                aria-label={`Рассмотреть фото: ${p.name}`}
                title="Рассмотреть фото"
              >
                <img src={p.img} alt={p.name} />
                <span className="product__zoom-badge" aria-hidden="true">
                  {LOUPE}
                </span>
              </button>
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
              {(p.sku || p.material || p.weight || p.size) && (
                <ul className="product-page__specs">
                  {p.sku && (
                    <li>
                      <span>Артикул</span>
                      <b>{p.sku}</b>
                    </li>
                  )}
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

      {/* просмотр фото товара: на весь экран, клик по фото приближает */}
      {zoom &&
        createPortal(
          <div
            className="product-zoom"
            role="dialog"
            aria-modal="true"
            aria-label={`Фото товара: ${p.name}`}
            onClick={closeZoom}
          >
            <button
              type="button"
              className="product-zoom__close"
              onClick={closeZoom}
              aria-label="Закрыть"
            >
              ✕
            </button>
            <img
              src={p.img}
              alt={p.name}
              className={`product-zoom__img${magnified ? " is-magnified" : ""}`}
              style={
                magnified
                  ? { transform: `translate(${pos.x}px, ${pos.y}px) scale(2)` }
                  : undefined
              }
              onClick={(e) => {
                e.stopPropagation();
                if (moved.current) {
                  moved.current = false;
                  return;
                }
                toggleMagnify();
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              draggable={false}
            />
            <div className="product-zoom__hint">
              {magnified
                ? "Потяните фото, чтобы переместить · клик - уменьшить"
                : "Нажмите на фото, чтобы приблизить"}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
