import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import Chevron from "../components/Chevron";

/** Личный кабинет: профиль, избранное, корзина и выход. */
export default function Account() {
  const { user, isAuth, logout } = useAuth();
  const { count: wishCount } = useWishlist();
  const { count: cartCount } = useCart();

  if (!isAuth) {
    return (
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <div className="cart__empty" style={{ marginTop: 20 }}>
          <h3>Нужно войти</h3>
          <p>
            Личный кабинет доступен после входа. В прототипе авторизация
            условная - подойдут любые данные.
          </p>
          <Link to="/login" className="btn">
            Войти
          </Link>
        </div>
      </div>
    );
  }

  const MONTHS = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ];
  const d = new Date(user.since);
  const since = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>{user.name}</h1>
        <p>Клиент Restika · с нами с {since}</p>{" "}
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="account">
            <aside className="account__card">
              <h3>Контакты</h3>
              <dl className="account__list">
                <div>
                  <dt>Имя</dt>
                  <dd>{user.name}</dd>
                </div>
                <div>
                  <dt>Телефон</dt>
                  <dd>{user.phone || "не указан"}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>{user.email || "не указан"}</dd>
                </div>
                <div>
                  <dt>Компания</dt>
                  <dd>{user.company || "не указана"}</dd>
                </div>
              </dl>
              <button className="btn btn--ghost" onClick={logout}>
                Выйти
              </button>
            </aside>

            <div className="account__cards">
              <Link to="/wishlist" className="account__tile">
                <b>Избранное</b>
                <span>
                  {wishCount} {wishCount === 1 ? "товар" : "товаров"}
                </span>
              </Link>
              <Link to="/cart" className="account__tile">
                <b>Корзина</b>
                <span>
                  {cartCount} {cartCount === 1 ? "товар" : "товаров"}
                </span>
              </Link>
              <Link to="/catalog" className="account__tile">
                <b>Каталог</b>
                <span>12 000 позиций</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
