import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { PRODUCTS } from '../data'

const BasketIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z" />
  </svg>
)

export default function PopularProducts() {
  const { add } = useCart()
  const [added, setAdded] = useState({})

  const onAdd = (p) => {
    add(p)
    setAdded((s) => ({ ...s, [p.id]: true }))
    setTimeout(() => setAdded((s) => ({ ...s, [p.id]: false })), 1600)
  }

  return (
    <section className="section section--tight" id="products">
      <div className="container">
        <div className="section__head section__head--split">
          <div>
            <span className="eyebrow">Хиты продаж</span>
            <h2>Популярные товары</h2>
            <p>Товары, которые чаще всего заказывают рестораны и отели. Отгрузка со склада за 1 день.</p>
          </div>
          <Link to="/catalog" className="btn btn--ghost">Весь каталог →</Link>
        </div>

        <div className="products">
          {PRODUCTS.slice(0, 8).map((p) => (
            <article className="product" key={p.id}>
              <Link to={`/product/${p.id}`} className="product__img">
                <img src={p.img} alt={p.name} />
              </Link>
              <div className="product__body">
                <Link to={`/product/${p.id}`} className="product__name">{p.name}</Link>
                <div className="product__meta">
                  <span>{p.brand}</span>
                  <span>·</span>
                  <span>в наличии</span>
                </div>
                <div className="product__price">{p.price.toLocaleString('ru-RU')} ₽</div>
                <button
                  className={`product__add${added[p.id] ? ' is-added' : ''}`}
                  onClick={() => onAdd(p)}
                >
                  {added[p.id] ? 'В корзине' : 'Добавить в корзину'}
                  <BasketIcon />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
