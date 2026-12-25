import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const BASKET = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z" />
  </svg>
);

const HEART = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 20.7s-7.6-4.6-9.6-9A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.6 5.3c-2 4.4-9.6 9-9.6 9z" />
  </svg>
);

/**
 * Карточка товара: фото, название, цена, «Добавить в корзину» и «Подробнее» под ней.
 * extra - необязательный блок, который добавляется в строку метаданных
 * (например, название линейки в каталоге).
 */
export default function ProductCard({
  product: p,
  extra = null,
  linkState = null,
}) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const wished = has(p.id);
  // процент скидки (0 - если товар не со скидкой)
  const discount = p.oldPrice
    ? Math.round((1 - p.price / p.oldPrice) * 100)
    : 0;

  return (
    <article className="product">
      <div className="product__media">
        <Link
          to={`/product/${p.id}`}
          state={linkState}
          className="product__img"
          aria-label={`Открыть карточку товара: ${p.name}`}
        >
          <img src={p.img} alt={p.name} />
        </Link>
        {discount > 0 && <span className="product__sale">-{discount}%</span>}
        <button
          className={`product__wish${wished ? " is-on" : ""}`}
          onClick={() => toggle(p.id)}
          aria-label={wished ? "Убрать из избранного" : "Добавить в избранное"}
          aria-pressed={wished}
          title={wished ? "В избранном" : "В избранное"}
        >
          {HEART}
        </button>
      </div>

      <div className="product__body">
        <Link
          to={`/product/${p.id}`}
          state={linkState}
          className="product__name"
        >
          {p.name}
        </Link>

        <div className="product__meta">
          <span>{p.brand}</span>
          <span>· {p.cat}</span>
          {p.sub && <span>· {p.sub}</span>}
          {extra && <span>· {extra}</span>}
        </div>

        {p.sku && <div className="product__sku">Артикул: {p.sku}</div>}

        {discount > 0 && (
          <div className="product__price-old">
            {p.oldPrice.toLocaleString("ru-RU")} ₽
          </div>
        )}
        <div className="product__price">
          {p.price.toLocaleString("ru-RU")} ₽
        </div>

        <button
          className={`product__add${added ? " is-added" : ""}`}
          onClick={onAdd}
        >
          {/* на телефоне надпись короче - так она читается в карточке */}
          <span className="product__add-text product__add-text--long">
            {added ? "В корзине" : "Добавить в корзину"}
          </span>
          <span className="product__add-text product__add-text--short">
            {added ? "В корзине" : "В корзину"}
          </span>
          {BASKET}
        </button>

        <Link
          to={`/product/${p.id}`}
          state={linkState}
          className="product__more"
        >
          Подробнее
        </Link>
      </div>
    </article>
  );
}
