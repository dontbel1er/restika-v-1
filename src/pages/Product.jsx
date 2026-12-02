import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { PRODUCTS } from '../data'

export default function Product() {
  const { id } = useParams()
  const { add } = useCart()
  const p = PRODUCTS.find((x) => String(x.id) === String(id)) || PRODUCTS[0]

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link><span>/</span><Link to="/catalog">Каталог</Link><span>/</span><span>{p.cat}</span>
        </div>
        <h1 style={{ fontSize: 28, maxWidth: 820 }}>{p.name}</h1>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
            <div style={{ background: '#fff', borderRadius: 12, padding: 40, display: 'grid', placeItems: 'center', minHeight: 420 }}>
              <img src={p.img} alt={p.name} style={{ maxHeight: 340, mixBlendMode: 'multiply' }} />
            </div>

            <div style={{ background: '#fff', borderRadius: 12, padding: 32 }}>
              <div style={{ fontSize: 12, color: '#999' }}>{p.brand} · {p.cat}</div>
              <div style={{ fontSize: 28, fontWeight: 600, margin: '10px 0 18px' }}>{p.price.toLocaleString('ru-RU')} ₽</div>
              <div style={{ fontSize: 13, color: '#707070', lineHeight: 1.7, marginBottom: 22 }}>
                В наличии на складе в Новосибирске — {p.stock} шт. Отгрузка в течение 1 рабочего дня,
                доставка по России. Для сетей и оптовых клиентов — отсрочка до 30 дней.
              </div>
              <button className="btn" onClick={() => add(p)} style={{ width: '100%' }}>Добавить в корзину</button>
              <Link to="/catalog" className="btn btn--ghost" style={{ width: '100%', marginTop: 10 }}>Перейти в каталог</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
