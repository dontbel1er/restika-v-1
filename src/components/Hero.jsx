import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/**
 * Текст hero один и тот же на всех слайдах - меняются только фотографии.
 */
const HERO = {
  eyebrow: "Поставка для HoReCa · Новосибирск и Россия",
  title: "Посуда и оборудование для любого формата заведения",
  accent: "для любого формата заведения",
  note: "Фото из нашего шоурума в Новосибирске",
  cta: ["Смотреть каталог", "/catalog"],
};

const SLIDES = [
  {
    img: "/img/office-hero.jpg",
    note: "Фото из нашего шоурума в Новосибирске",
  },
  { img: "/img/hero-1.jpg", note: "Фарфор, стекло и деколь" },
  { img: "/img/hero-2.jpg", note: "Столовые приборы из нержавеющей стали" },
];

const AUTOPLAY_MS = 7500;

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const timer = useRef(null);

  const go = useCallback((next) => {
    setIndex((i) => (next + SLIDES.length) % SLIDES.length);
    setTick((t) => t + 1);
  }, []);

  // автосмена: отсчёт начинается заново при каждой смене кадра,
  // поэтому ручное перелистывание сбрасывает время жизни слайда
  useEffect(() => {
    timer.current = setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % SLIDES.length);
      setTick((t) => t + 1);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer.current);
  }, [index, tick]);

  return (
    <section className="hero" id="hero">
      <div className="hero__slides">
        {SLIDES.map((s, i) => (
          <div
            className={`hero__slide${i === index ? " is-active" : ""}`}
            key={s.img}
            aria-hidden={i !== index}
          >
            <div
              className="hero__bg"
              style={{ "--hero-bg": `url(${s.img})` }}
            />
            <div className="hero__scrim" />
          </div>
        ))}
      </div>

      <div className="hero__inner">
        <div className="hero__content">
          <span className="hero__eyebrow">{HERO.eyebrow}</span>
          <h1>
            {HERO.title.split(HERO.accent)[0]}
            <em>{HERO.accent}</em>
            {HERO.title.split(HERO.accent)[1]
              ? HERO.title.split(HERO.accent)[1]
              : ""}
          </h1>

          <p className="hero__lead">
            Здесь можно купить посуду, оборудование и инвентарь для ресторанов,
            отелей и кейтеринга - оптом, с отгрузкой из Новосибирска и доставкой
            по России.
          </p>

          <div className="hero__actions">
            <Link to={HERO.cta[1]} className="btn">
              {HERO.cta[0]}
            </Link>
            <Link to="/contacts" className="btn btn--ghost hero__btn-ghost">
              Получить прайс
            </Link>
          </div>

          <div className="hero__creds">
            {[
              ["3 года", "на рынке HoReCa"],
              ["12 000", "позиций на складе"],
              ["40+", "официальных брендов"],
              ["1 500+", "заведений-клиентов"],
            ].map(([v, l]) => (
              <div className="hero__cred" key={v}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        className="hero__nav hero__nav--prev"
        onClick={() => go(index - 1)}
        aria-label="Предыдущее фото"
      >
        ‹
      </button>
      <button
        className="hero__nav hero__nav--next"
        onClick={() => go(index + 1)}
        aria-label="Следующее фото"
      >
        ›
      </button>

      <div className="hero__dots" role="tablist" aria-label="Фотографии">
        {SLIDES.map((s, i) => (
          <button
            key={s.img}
            role="tab"
            aria-selected={i === index}
            aria-label={`Фото ${i + 1}: ${s.note}`}
            className={`hero__dot${i === index ? " is-active" : ""}`}
            onClick={() => go(i)}
          >
            {i === index && (
              <span
                className="hero__dot__fill"
                key={`${index}-${tick}`}
                style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
