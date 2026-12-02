import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const SLIDES = [
  {
    img: '/img/office-hero.jpg',
    eyebrow: 'Поставка для HoReCa · Новосибирск и Россия',
    title: 'Посуда и оборудование — для любого формата заведения',
    accent: 'для любого формата заведения',
    lead: 'Один поставщик на всю концепцию: фарфор, стекло, кухонное оборудование, бар и химия. Закрываем полный цикл снабжения, сроки и документы.',
    note: 'Фото из нашего шоурума в Новосибирске',
    cta: ['Смотреть каталог', '/catalog'],
  },
  {
    img: '/img/hero-1.jpg',
    eyebrow: 'Сервировка под концепцию · Коллекции 40+ брендов',
    title: 'Сервировка, которая говорит за заведение ещё до подачи',
    accent: 'говорит за заведение',
    lead: 'Подберём тарелки, бокалы и приборы так, чтобы сервировка работала на вашу концепцию и меню. Соберём комплект под формат зала, поток гостей и стиль.',
    note: 'Фарфор, стекло и деколь — 1 840 позиций',
    cta: ['Смотреть посуду', '/catalog?q=Фарфор'],
  },
  {
    img: '/img/hero-2.jpg',
    eyebrow: 'Столовые приборы · Нержавеющая сталь',
    title: 'Столовые приборы для зала и регламента',
    accent: 'для зала и регламента',
    lead: 'Нержавеющая сталь, честная толщина и фирменная укладка: вилки, ножи, ложки и десертные наборы. Поставим партию под заказ или со склада за 1 день.',
    note: '2 260 позиций столовых приборов',
    cta: ['Смотреть приборы', '/catalog?q=Столовые'],
  },
]

const AUTOPLAY_MS = 7500

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [tick, setTick] = useState(0)
  const timer = useRef(null)

  const go = useCallback((next) => {
    setIndex((i) => (next + SLIDES.length) % SLIDES.length)
    setTick((t) => t + 1)
  }, [])

  // автосмена: отсчёт начинается заново при каждой смене кадра,
  // поэтому ручное перелистывание сбрасывает время жизни слайда
  useEffect(() => {
    timer.current = setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % SLIDES.length)
      setTick((t) => t + 1)
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer.current)
  }, [index, tick])

  const slide = SLIDES[index]

  return (
    <section className="hero" id="hero">
      <div className="hero__slides">
        {SLIDES.map((s, i) => (
          <div className={`hero__slide${i === index ? ' is-active' : ''}`} key={s.img} aria-hidden={i !== index}>
            <div className="hero__bg" style={{ '--hero-bg': `url(${s.img})` }} />
            <div className="hero__scrim" />
          </div>
        ))}
      </div>

      <div className="hero__inner">
        <div className="hero__content" key={index}>
          <span className="hero__eyebrow">{slide.eyebrow}</span>
          <h1>
            {slide.title.split(slide.accent)[0]}
            <em>{slide.accent}</em>
            {slide.title.split(slide.accent)[1] ? slide.title.split(slide.accent)[1] : ''}
          </h1>
          <p className="hero__lead">{slide.lead}</p>

          <div className="hero__actions">
            <Link to={slide.cta[1]} className="btn">{slide.cta[0]}</Link>
            <a href="#contact" className="btn btn--ghost hero__btn-ghost">Получить прайс</a>
          </div>

          <div className="hero__creds">
            {[['15 лет', 'на рынке HoReCa'], ['12 000', 'позиций на складе'], ['40+', 'официальных брендов'], ['1 500+', 'заведений-клиентов']].map(([v, l]) => (
              <div className="hero__cred" key={v}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hero__cap">
        <span>{slide.note}</span>
      </div>

      <button className="hero__nav hero__nav--prev" onClick={() => go(index - 1)} aria-label="Предыдущее фото">‹</button>
      <button className="hero__nav hero__nav--next" onClick={() => go(index + 1)} aria-label="Следующее фото">›</button>

      <div className="hero__dots" role="tablist" aria-label="Фотографии">
        {SLIDES.map((s, i) => (
          <button
            key={s.img}
            role="tab"
            aria-selected={i === index}
            aria-label={`Фото ${i + 1}: ${s.note}`}
            className={`hero__dot${i === index ? ' is-active' : ''}`}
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
  )
}
