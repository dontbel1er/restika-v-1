import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Chevron from "../components/Chevron";

/** Правка №6: корзина не обнуляется при переходе между страницами (persist в localStorage). */
export default function Cart() {
  const { items, count, sum, setQty, remove, clear } = useCart();

  if (!items.length) {
    return (
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <div className="cart__empty" style={{ marginTop: 20 }}>
          <h3>Корзина пуста</h3>
          <p>Выберите посуду и оборудование в каталоге</p>
          <Link to="/catalog" className="btn">
            Открыть каталог
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>Корзина</h1>
        <p>
          {count} {count === 1 ? "товар" : "товаров"} · оформление заказа
          занимает 3 минуты
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="cart">
            <div className="cart__list">
              {items.map((p) => (
                <div className="cart__row" key={p.id}>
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
                      Удалить
                    </button>
                  </div>
                  <div className="cart__qty">
                    <button
                      onClick={() => setQty(p.id, p.qty - 1)}
                      aria-label="Уменьшить"
                    >
                      −
                    </button>
                    <span>{p.qty}</span>
                    <button
                      onClick={() => setQty(p.id, p.qty + 1)}
                      aria-label="Увеличить"
                    >
                      +
                    </button>
                  </div>
                  <div className="cart__price">
                    {(p.price * p.qty).toLocaleString("ru-RU")} ₽
                  </div>
                </div>
              ))}
              <div
                style={{
                  padding: "14px 0 20px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <button className="cart__remove" onClick={clear}>
                  Очистить корзину
                </button>
                <Link
                  to="/catalog"
                  className="link-underline"
                  style={{ fontSize: 13 }}
                >
                  Продолжить покупки
                </Link>
              </div>
            </div>

            <aside className="cart__sum">
              <h3>Итого</h3>
              <div className="cart__sumline">
                <span>Товары, {count} шт.</span>
                <span>{sum.toLocaleString("ru-RU")} ₽</span>
              </div>
              <div className="cart__sumline">
                <span>Доставка по Новосибирску</span>
                <span>бесплатно</span>
              </div>
              <div className="cart__sumline">
                <span>НДС 20%</span>
                <span>{(sum * 0.2).toLocaleString("ru-RU")} ₽</span>
              </div>
              <div className="cart__sumline total">
                <span>К оплате</span>
                <span>{(sum * 1.2).toLocaleString("ru-RU")} ₽</span>
              </div>
              <button className="btn">Оформить заказ</button>
              <p className="cart__note">
                Корзина сохраняется в браузере и не обнуляется при переходе на
                другие страницы. Оплата: счёт для юрлиц, СБП, карты
                МИР/Visa/Mastercard. Отгрузка со склада - 1 рабочий день.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
