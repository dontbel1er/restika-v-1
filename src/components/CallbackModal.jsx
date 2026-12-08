import { useEffect, useRef, useState } from "react";

const METHODS = [
  {
    id: "phone",
    label: "Телефон",
    dative: "телефону",
    hint: "Перезвоним в рабочее время",
    placeholder: "+7 900 000-00-00",
    type: "tel",
  },
  {
    id: "email",
    label: "E-mail",
    dative: "почте",
    hint: "Пришлём ответ на почту",
    placeholder: "ivan@company.ru",
    type: "email",
  },
  {
    id: "telegram",
    label: "Telegram",
    dative: "Telegram",
    hint: "Напишем вам в Telegram",
    placeholder: "@username",
    type: "text",
  },
];

/**
 * Модальное окно «Запросить обратную связь»: пользователь выбирает удобный
 * способ связи и оставляет контакт. Бэкенда в прототипе нет - запрос
 * показывается подтверждением (данные никуда не отправляются).
 */
export default function CallbackModal({ onClose }) {
  const [method, setMethod] = useState("phone");
  const [values, setValues] = useState({ phone: "", email: "", telegram: "" });
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const boxRef = useRef(null);
  const firstFieldRef = useRef(null);

  // блокируем прокрутку страницы, пока открыто окно
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    firstFieldRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const current = METHODS.find((m) => m.id === method);

  const onSubmit = (e) => {
    e.preventDefault();
    const value = values[method].trim();
    if (!value) {
      setError("Укажите контакт для обратной связи");
      return;
    }
    if (method === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      setError("Проверьте e-mail");
      return;
    }
    if (method === "phone" && value.replace(/\D/g, "").length < 10) {
      setError("Проверьте номер телефона");
      return;
    }
    if (
      method === "telegram" &&
      !value.startsWith("@") &&
      !/^https:\/\/t\.me\//i.test(value)
    ) {
      setError("Логин Telegram - в формате @username");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <div
      className="modal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal__box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={boxRef}
      >
        <button className="modal__close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>

        {sent ? (
          <div className="modal__done">
            <h3 id="modal-title">Запрос принят</h3>
            <p>
              Мы свяжемся с вами по {current.dative}: {values[method].trim()}.
            </p>
            <button className="btn" onClick={onClose}>
              Понятно
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <h3 id="modal-title">Запросить обратную связь</h3>
            <p className="modal__lead">
              Выберите удобный способ: напишем или перезвоним и ответим по
              прайсу и срокам отгрузки.
            </p>

            <div
              className="modal__choice"
              role="radiogroup"
              aria-label="Способ связи"
            >
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={method === m.id}
                  className={`modal__option${method === m.id ? " is-on" : ""}`}
                  onClick={() => {
                    setMethod(m.id);
                    setError("");
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <label className="auth__field">
              <span>Ваше имя</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Иван Петров"
                autoComplete="name"
              />
            </label>

            <label className="auth__field">
              <span>{current.label}</span>
              <input
                ref={firstFieldRef}
                type={current.type}
                value={values[method]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [method]: e.target.value }))
                }
                placeholder={current.placeholder}
                inputMode={
                  method === "phone"
                    ? "tel"
                    : method === "email"
                      ? "email"
                      : "text"
                }
              />
            </label>

            <p className="modal__hint">{current.hint}</p>

            {error && <p className="auth__error">{error}</p>}

            <div className="modal__actions">
              <button className="btn" type="submit">
                Отправить запрос
              </button>
              <button
                className="btn btn--ghost"
                type="button"
                onClick={onClose}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
