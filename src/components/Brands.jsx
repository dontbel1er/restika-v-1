import { BRANDS, BRAND_LOGOS } from '../data'

/** Правка №7: бренды — пока статичные иконки, оформлены аккуратной сеткой. */
export default function Brands() {
  return (
    <section className="section section--white" id="brands">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">Бренды</span>
          <h2>Бренды, которые уже завоевали сердца тысячи клиентов</h2>
          <p>Мы официальный дистрибьютор — по всей России действует гарантия и сервис производителей.</p>
        </div>

        <div className="brands__grid">
          {BRAND_LOGOS.map((f) => (
            <div className="brand" key={f}>
              <img src={`/img/${f}`} alt="Логотип бренда" />
            </div>
          ))}
          {BRANDS.slice(0, 6).map((b) => (
            <div className="brand brand--name" key={b}>{b}</div>
          ))}
        </div>
      </div>
    </section>
  )
}
