import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import CandyBoxIcon from "./CandyBoxIcon";
import { useViewportMode } from "../hooks/useViewportMode";

import { CATEGORIES, PRODUCTS, SUBCATEGORIES } from "../data";

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z" />
  </svg>
);

const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const BasketIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z" />
  </svg>
);

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 20.7s-7.6-4.6-9.6-9A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.6 5.3c-2 4.4-9.6 9-9.6 9z" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z" />
  </svg>
);

/** Минималистичная контурная иконка телефона для контактной полосы. */

/**
 * Иконка «каталог» - candy box: сетка 3x3 из точек из набора menu icons.
 * Цвет наследуется (currentColor).
 */

const PhoneStrokeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6.4 3.5h2.9l1.5 3.9-2 1.4a12.4 12.4 0 0 0 6.4 6.4l1.4-2 3.9 1.5v2.9a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2z" />
  </svg>
);

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

const ClockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

const BurgerIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3 7h18M3 12h18M3 17h18" />
  </svg>
);

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

function SmartSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const norm = q.trim().toLowerCase();
  const cats = useMemo(
    () =>
      norm
        ? SUBCATEGORIES.filter((c) => c.toLowerCase().includes(norm)).slice(
            0,
            5,
          )
        : SUBCATEGORIES.slice(0, 5),
    [norm],
  );
  const goods = useMemo(
    () =>
      norm
        ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(norm)).slice(
            0,
            4,
          )
        : [],
    [norm],
  );
  const tiles = useMemo(
    () =>
      norm
        ? CATEGORIES.filter((c) => c.title.toLowerCase().includes(norm)).slice(
            0,
            3,
          )
        : [],
    [norm],
  );

  const go = (path) => {
    setOpen(false);
    setQ("");
    navigate(path);
  };

  return (
    <div className="search" ref={boxRef}>
      <div className="search__input">
        <SearchIcon />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && q.trim())
              go(`/catalog?q=${encodeURIComponent(q.trim())}`);
          }}
          placeholder="Найти…"
          aria-label="Поиск по каталогу"
        />
      </div>

      {open && (
        <div className="search__hint">
          {!!tiles.length && (
            <>
              <h5>Разделы</h5>
              <ul>
                {tiles.map((c) => (
                  <li key={c.slug} onClick={() => go(`/catalog/${c.slug}`)}>
                    {c.title}{" "}
                    <span>{c.count.toLocaleString("ru-RU")} товаров</span>
                  </li>
                ))}
              </ul>
              <hr />
            </>
          )}
          <h5>{norm ? "Категории" : "Популярные категории"}</h5>
          <ul>
            {cats.map((c) => (
              <li
                key={c}
                onClick={() => go(`/catalog?q=${encodeURIComponent(c)}`)}
              >
                {c} <span>›</span>
              </li>
            ))}
          </ul>
          {!!goods.length && (
            <>
              <hr />
              <h5>Товары</h5>
              <ul>
                {goods.map((p) => (
                  <li key={p.id} onClick={() => go(`/product/${p.id}`)}>
                    {p.name.slice(0, 34)}…{" "}
                    <span>{p.price.toLocaleString("ru-RU")} ₽</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {norm && !goods.length && !tiles.length && (
            <p style={{ fontSize: 13, color: "#999", padding: "6px 10px" }}>
              Ничего не найдено. Попробуйте уточнить запрос или{" "}
              <a href="/catalog" style={{ color: "#d55a29" }}>
                посмотрите каталог
              </a>
              .
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const { isAuth, user, logout } = useAuth();
  const viewport = useViewportMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);
  const [catOpen, setCatOpen] = useState(false);

  // закрываем панели при смене страницы
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCatOpen(false);
  }, [location.pathname, location.hash]);

  // закрываем по клику вне шапки
  useEffect(() => {
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setSearchOpen(false);
        setCatOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setCatOpen(false);
      setMenuOpen(false);
      setSearchOpen(false);
      // снимаем фокус, чтобы состояние не выглядело «залипшим»
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggleMenu = () => {
    setMenuOpen((v) => !v);
    setSearchOpen(false);
    setCatOpen(false);
  };
  const toggleSearch = () => {
    setSearchOpen((v) => !v);
    setMenuOpen(false);
    setCatOpen(false);
  };

  const navLinks = [
    ["О нас", "/about"],
    ["Отзывы", "/reviews"],
    ["FAQ", "/#faq"],
    ["Проекты", "/projects"],
    ["Контакты", "/contacts"],
    ["Новости", "/news"],
  ];

  const catColumns = [
    SUBCATEGORIES.slice(0, 4),
    SUBCATEGORIES.slice(4, 8),
    SUBCATEGORIES.slice(8),
  ];

  return (
    <header className="header" ref={headerRef}>
      {/* контактная полоса: телефон, почта и режим работы - вне основной навигации */}
      <div className="header__top">
        <div className="container header__top-inner">
          <a
            href="tel:+73832645004"
            className="header__top-item header__top-item--phone"
          >
            <span className="header__top-icon">{PhoneStrokeIcon()}</span>
            +7 383 264 5004
          </a>
          <a href="mailto:info@restikapro.ru" className="header__top-item">
            <span className="header__top-icon">{MailIcon()}</span>
            info@restikapro.ru
          </a>
          <span className="header__top-item">
            <span className="header__top-icon">{ClockIcon()}</span>
            Пн-Сб, 10:00-19:00
          </span>
        </div>
      </div>

      <div className="header__row">
        <button
          className="burger"
          onClick={toggleMenu}
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <CloseIcon /> : <BurgerIcon />}
        </button>

        <nav className="header__nav">
          <NavLink to="/about">О нас</NavLink>
          <NavLink to="/reviews">Отзывы</NavLink>

          <div
            className={`header__cat${catOpen ? " is-open" : ""}`}
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              className="header__cat-btn"
              onClick={() => setCatOpen(true)}
              aria-expanded={catOpen}
              aria-haspopup="true"
            >
              Каталог
              <span className="header__cat-caret" aria-hidden="true">
                <svg viewBox="0 0 10 6" fill="currentColor">
                  <path d="M0 0h10L5 6z" />
                </svg>
              </span>
            </button>

            {catOpen && (
              <div className="cat-dropdown" role="menu">
                <div className="cat-dropdown__cols">
                  {catColumns.map((col, i) => (
                    <ul key={i}>
                      {col.map((c) => (
                        <li key={c}>
                          <Link to={`/catalog?q=${encodeURIComponent(c)}`}>
                            {c}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>

                <div className="cat-dropdown__side">
                  <Link to="/catalog?sort=new" className="cat-tile">
                    <b>Новинки</b>
                    <span>Свежие поступления</span>
                  </Link>
                  <Link
                    to="/catalog?sort=sale"
                    className="cat-tile cat-tile--sale"
                  >
                    <b>Распродажа</b>
                    <span>Спеццены</span>
                  </Link>
                  <Link to="/catalog" className="cat-dropdown__all">
                    <span className="cat-dropdown__all-text">Весь каталог</span>
                    <CandyBoxIcon className="cat-dropdown__all-icon" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/projects">Проекты</NavLink>
          <NavLink to="/contacts">Контакты</NavLink>
          <NavLink to="/news">Новости</NavLink>
        </nav>

        <Link to="/" className="header__logo" aria-label="Restika - на главную">
          <img
            src="/img/68ae8d74b8400cbb6c01dac4_Restica_logo.svg"
            alt="Restika"
          />
          <span className="header__build" title="Режим вёрстки">
            {viewport.label} {viewport.width}px
          </span>
        </Link>

        <div className="header__right">
          <div className="header__search">
            <SmartSearch />
          </div>
          <button
            className="search-toggle"
            onClick={toggleSearch}
            aria-label="Поиск"
            aria-expanded={searchOpen}
          >
            <SearchIcon />
          </button>
          {isAuth ? (
            <Link
              to="/account"
              className="auth-link"
              title={user.email || user.name}
            >
              <UserIcon />
              <span>{user.name}</span>
            </Link>
          ) : (
            <Link to="/login" className="auth-link" title="Войти">
              <UserIcon />
              <span>Войти</span>
            </Link>
          )}
          <Link to="/cart" className="cart-btn">
            Корзина
            <span className="cart-btn__count">{count}</span>
          </Link>
          <Link
            to="/wishlist"
            className="wish-btn"
            aria-label={`Избранное: ${wishCount}`}
            title="Избранное"
          >
            <HeartIcon />
            {wishCount > 0 && (
              <span className="wish-btn__count">{wishCount}</span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="mobile-search">
          <SmartSearch />
        </div>
      )}

      {menuOpen && (
        <div className="mobile-menu">
          <nav className="mobile-menu__nav">
            <button
              className={`mobile-menu__item${catOpen ? " is-open" : ""}`}
              onClick={() => setCatOpen((v) => !v)}
              aria-expanded={catOpen}
            >
              Каталог
              <span className="mobile-menu__caret" aria-hidden="true">
                <svg viewBox="0 0 10 6" fill="currentColor">
                  <path d="M0 0h10L5 6z" />
                </svg>
              </span>
            </button>
            {catOpen && (
              <ul className="mobile-menu__sub">
                {SUBCATEGORIES.slice(0, 6).map((c) => (
                  <li key={c}>
                    <Link to={`/catalog?q=${encodeURIComponent(c)}`}>{c}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/catalog" className="mobile-menu__sub-all">
                    Весь каталог
                    <CandyBoxIcon className="mobile-menu__sub-icon" />
                  </Link>
                </li>
              </ul>
            )}
            {navLinks.map(([label, to]) => (
              <NavLink key={label} to={to} className="mobile-menu__item">
                {label}
              </NavLink>
            ))}
            <Link
              to="/wishlist"
              className="mobile-menu__item"
              onClick={() => setMenuOpen(false)}
            >
              Избранное
              {wishCount > 0 && (
                <span className="mobile-menu__badge">{wishCount}</span>
              )}
            </Link>
            {isAuth ? (
              <>
                <Link
                  to="/account"
                  className="mobile-menu__item"
                  onClick={() => setMenuOpen(false)}
                >
                  {user.name}
                </Link>
                <button
                  className="mobile-menu__item"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="mobile-menu__item"
                onClick={() => setMenuOpen(false)}
              >
                Войти
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
