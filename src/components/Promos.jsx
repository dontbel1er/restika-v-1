import { Link } from 'react-router-dom'
import { PROMOS } from '../data'

/** Правка №17: блок акций (опционально из брифа, добавлен). */
export default function Promos() {
  return (
    <section className="section section--tight">
      <div className="container">
        <div className="promos">
          {PROMOS.map((p) => (
            <article className="promo" key={p.title}>
              <span className="promo__tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <Link to="/catalog" className="btn btn--light">Смотреть предложение</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
