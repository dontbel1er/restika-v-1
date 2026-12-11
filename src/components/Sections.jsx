import { Link } from "react-router-dom";
import { NEWS, PORTFOLIO, REVIEWS } from "../data";

export function Portfolio({ titleTag: Title = "h2" }) {
  const p = PORTFOLIO[0];
  return (
    <section className="section section--white" id="portfolio">
      <div className="container">
        <div className="section__head">
          <Title>Портфолио</Title>
        </div>

        <div className="portfolio">
          <div
            className="portfolio__media"
            style={{ backgroundImage: `url(${p.img})` }}
          />
          <div className="portfolio__body">
            <span className="portfolio__date">{p.date}</span>
            <h3>{p.title}</h3>
            <Link to="/catalog" className="btn">
              {p.cta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Reviews({ titleTag: Title = "h2" }) {
  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">Отзывы</span>
          <Title>Что говорят наши клиенты</Title>
          <p>Средняя оценка 4,9 из 5 - 128 отзывов на Яндекс Картах и 2ГИС.</p>
        </div>

        <div className="reviews">
          {REVIEWS.map((r) => (
            <article className="review" key={r.author}>
              <div className="review__head">
                <div className="review__ava">{r.author[0]}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{r.author}</div>
                  <div className="review__stars">{"★".repeat(r.rating)}</div>
                </div>
                <span
                  style={{ marginLeft: "auto", fontSize: 12, color: "#999" }}
                >
                  {r.date}
                </span>
              </div>
              <p>{r.text}</p>
            </article>
          ))}
        </div>

        <div
          className="review__rating"
          style={{ marginTop: 24, justifyContent: "center", gap: 20 }}
        >
          <b>4,9</b>
          <div>
            <div className="review__stars" style={{ fontSize: 18 }}>
              ★★★★★
            </div>
            <span>128 отзывов · Яндекс Карты и 2ГИС</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function News({ titleTag: Title = "h2" }) {
  return (
    <section className="section section--white" id="news">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">Медиа</span>
          <Title>Новости, события, полезные статьи</Title>
        </div>

        <div className="news">
          {NEWS.map((n) => (
            <a
              className="news__card"
              href="#news"
              key={n.title}
              style={{ backgroundImage: `url(${n.img})` }}
            >
              <div className="news__overlay">
                <h3>{n.title}</h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
