import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { PRODUCTS } from "../data";
import Chevron from "../components/Chevron";

/** Избранное: товары, отмеченные сердечком на карточке. Разметка - как в корзине. */
export default function Wishlist() {
  const { ids, count, remove, clear } = useWishlist();
  const { add } = useCart();

  const items = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);


  if (!items.length) {
    return (
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <div className="cart__empty" style={{ marginTop: 20 }}>
          <h3>В избранном пока пусто</h3>
          <p>
            Нажмите на сердечко у товара в каталоге - он сохранится здесь и
            будет ждать вас при следующем заказе.
          </p>
          <Link to="/catalog" className="btn">
            Открыть каталог
          </Link>
        </div>
      </div>
    );
  }

  const total = items.reduce((s, p) => s + p.price, 0);

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>Избранное</h1>
        <p>
          {count} {count === 1 ? "товар" : "товаров"} · сохраняется в браузере,
          можно вернуться в любой момент
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="cart">
            <div className="cart__list">
              {items.map((p) => (
                <div className="cart__row wishlist__row" key={p.id}>
                  <div className="cart__thumb">
                    <img src={p.img} alt={p.name} />
                  </div>
                  <div>
                    <Link to={`/product/${p.id}`} className="cart__name">
                      {p.name}
                    </Link>
                    <div className="cart__brand">
                      {p.brand} · {p.cat} · в наличии {p.stock} шт.
                    </div>
                    <button
                      className="cart__remove"
                      onClick={() => remove(p.id)}
                      style={{ marginTop: 8 }}
                    >
                      Убрать из избранного
                    </button>
                  </div>
                  <div className="cart__price">
                    {p.price.toLocaleString("ru-RU")} ₽
                  </div>
                  <button className="btn btn--ghost" onClick={() => add(p)}>
                    В корзину
                  </button>
                </div>
              ))}
              <div style={{ padding: "14px 0 20px" }}>
                <button className="cart__remove" onClick={clear}>
                  Очистить список
                </button>
              </div>
            </div>

            <aside className="cart__sum">
              <h3>Итого</h3>
              <div className="cart__sumline">
                <span>Товаров</span>
                <span>{count}</span>
              </div>
              <div className="cart__sumline total">
                <span>Сумма</span>
                <span>{total.toLocaleString("ru-RU")} ₽</span>
              </div>
              <button
                className="btn"
                onClick={() => items.forEach((p) => add(p))}
              >
                Добавить всё в корзину
              </button>
              <p className="cart__note">
                Избранное хранится в браузере и не сбрасывается при переходе
                между страницами. Отгрузка со склада - 1 рабочий день.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
