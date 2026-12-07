import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Chevron from "../components/Chevron";

/**
 * Вход и регистрация в личном кабинете.
 * Вход: логин (e-mail или телефон) и пароль.
 * Регистрация: имя, телефон, e-mail, компания, пароль и его подтверждение.
 * Авторизация в прототипе условная: данные не проверяются, пользователь
 * сохраняется в localStorage.
 */
export default function Login() {
  const { login, isAuth, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({
    login: "",
    name: "",
    phone: "",
    email: "",
    company: "",
    password: "",
    password2: "",
  });
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(true);
  const [agree, setAgree] = useState(true);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const switchMode = (m) => {
    setMode(m);
    setError("");
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (mode === "login") {
      const value = form.login.trim();
      if (!value) {
        setError("Введите e-mail или телефон");
        return;
      }
      if (!form.password) {
        setError("Введите пароль");
        return;
      }
      login({
        remember,
        email: value.includes("@") ? value : "",
        phone: value.includes("@") ? "" : value,
      });
      navigate(params.get("from") || "/account", { replace: true });
      return;
    }

    // регистрация
    if (!form.name.trim()) {
      setError("Укажите имя");
      return;
    }
    if (!form.email.trim() && !form.phone.trim()) {
      setError("Укажите e-mail или телефон");
      return;
    }
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setError("Проверьте e-mail");
      return;
    }
    if (!form.password) {
      setError("Введите пароль");
      return;
    }
    if (form.password !== form.password2) {
      setError("Пароли не совпадают");
      return;
    }
    if (!agree) {
      setError("Нужно принять условия политики обработки персональных данных");
      return;
    }

    login({ ...form, remember });
    navigate(params.get("from") || "/account", { replace: true });
  };

  if (isAuth) {
    return (
      <div className="container page-head page-head--center">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>Вы уже вошли как {user.name}</h1>
        <p>Можно перейти в личный кабинет или посмотреть избранное.</p>
        <div className="auth__actions">
          <Link to="/account" className="btn">
            Личный кабинет
          </Link>
          <Link to="/wishlist" className="btn btn--ghost">
            Избранное
          </Link>
        </div>
      </div>
    );
  }

  const isLogin = mode === "login";

  return (
    <>
      <div className="container page-head page-head--center">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
      </div>

      <section className="section section--tight">
        <div className="container">
          <form className="auth" onSubmit={onSubmit}>
            <div className="auth__card">
              <h1 className="auth__title">
                {isLogin ? "Вход в личный кабинет" : "Регистрация"}
              </h1>

              <div className="auth__tabs">
                <button
                  type="button"
                  className={isLogin ? "is-on" : ""}
                  onClick={() => switchMode("login")}
                >
                  Вход
                </button>
                <button
                  type="button"
                  className={!isLogin ? "is-on" : ""}
                  onClick={() => switchMode("register")}
                >
                  Регистрация
                </button>
              </div>

              {isLogin ? (
                <>
                  <label className="auth__field">
                    <span>Логин</span>
                    <input
                      value={form.login}
                      onChange={set("login")}
                      placeholder="e-mail или телефон"
                      autoComplete="username"
                    />
                  </label>

                  <label className="auth__field">
                    <span>Пароль</span>
                    <input
                      type="password"
                      value={form.password}
                      onChange={set("password")}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                  </label>

                  <div className="auth__row">
                    <label className="auth__check">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                      Сохранить пароль
                    </label>
                    <Link to="/#faq" className="auth__forgot">
                      Забыли пароль?
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <label className="auth__field">
                    <span>Имя</span>
                    <input
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Иван Петров"
                      autoComplete="name"
                    />
                  </label>

                  <label className="auth__field">
                    <span>Телефон</span>
                    <input
                      value={form.phone}
                      onChange={set("phone")}
                      placeholder="+7 900 000-00-00"
                      inputMode="tel"
                      autoComplete="tel"
                    />
                  </label>

                  <label className="auth__field">
                    <span>E-mail</span>
                    <input
                      value={form.email}
                      onChange={set("email")}
                      placeholder="ivan@company.ru"
                      inputMode="email"
                      autoComplete="email"
                    />
                  </label>

                  <label className="auth__field">
                    <span>Компания</span>
                    <input
                      value={form.company}
                      onChange={set("company")}
                      placeholder="Ресторан «Вкусно»"
                      autoComplete="organization"
                    />
                  </label>

                  <label className="auth__field">
                    <span>Пароль</span>
                    <input
                      type="password"
                      value={form.password}
                      onChange={set("password")}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                  </label>

                  <label className="auth__field">
                    <span>Повтор пароля</span>
                    <input
                      type="password"
                      value={form.password2}
                      onChange={set("password2")}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                  </label>

                  <div className="auth__row auth__row--agree">
                    <label className="auth__check">
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                      />
                      <span>
                        Я согласен/согласна с условиями{" "}
                        <Link
                          to="/#faq"
                          className="auth__forgot"
                          onClick={(e) => e.preventDefault()}
                        >
                          политики обработки персональных данных
                        </Link>
                      </span>
                    </label>
                  </div>
                </>
              )}

              {error && <p className="auth__error">{error}</p>}

              <button className="btn auth__submit" type="submit">
                {isLogin ? "Войти" : "Зарегистрироваться"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
