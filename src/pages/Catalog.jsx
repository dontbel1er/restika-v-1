import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { BRANDS, CATEGORIES, PRODUCTS, SUBCATEGORIES } from '../data'

const GROUPS = [
  { key: 'cat', label: 'Категория', items: SUBCATEGORIES },
  { key: 'brand', label: 'Бренд', items: BRANDS },
  { key: 'type', label: 'Тип товара', items: ['Фарфор', 'Керамика', 'Стекло', 'Нержавеющая сталь', 'Дерево', 'Пластик'] },
  { key: 'price', label: 'Цена', price: true },
  { key: 'stock', label: 'Наличие', items: ['В наличии', 'Под заказ', 'Хит продаж', 'Новинка'] },
]

const SORTS = [
  ['popular', 'Сначала популярные'],
  ['cheap', 'Сначала дешёвые'],
  ['expensive', 'Сначала дорогие'],
  ['new', 'Сначала новинки'],
]

/** Правка №12–13: каталог — отдельная страница с дропдаунами (заглушка). */
export default function Catalog() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') || '').toLowerCase()
  const sort = params.get('sort') || 'popular'
  const { add } = useCart()

  const [openGroup, setOpenGroup] = useState('cat')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [picked, setPicked] = useState({ cat: [], brand: [], type: [], stock: [] })
  const [price, setPrice] = useState({ from: '', to: '' })

  const category = CATEGORIES.find((c) => c.slug === slug)

  const list = useMemo(() => {
    let out = PRODUCTS.slice()
    if (q) out = out.filter((p) => p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    if (slug) {
      const cat = CATEGORIES.find((c) => c.slug === slug)
      if (cat) out = out.filter((p) => p.cat === cat.title)
    }
    if (picked.brand.length) out = out.filter((p) => picked.brand.includes(p.brand))
    if (picked.cat.length) out = out.filter((p) => picked.cat.includes(p.cat))
    if (price.from) out = out.filter((p) => p.price >= Number(price.from))
    if (price.to) out = out.filter((p) => p.price <= Number(price.to))
    if (sort === 'cheap') out.sort((a, b) => a.price - b.price)
    if (sort === 'expensive') out.sort((a, b) => b.price - a.price)
    if (sort === 'new') out.sort((a, b) => b.id - a.id)
    return out
  }, [q, slug, picked, price, sort])

  const toggle = (group, value) =>
    setPicked((p) => ({
      ...p,
      [group]: p[group].includes(value) ? p[group].filter((v) => v !== value) : [...p[group], value],
    }))

  const reset = () => {
    setPicked({ cat: [], brand: [], type: [], stock: [] })
    setPrice({ from: '', to: '' })
    setParams({})
  }

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link><span>/</span><Link to="/catalog">Каталог</Link>
          {category && <><span>/</span><span>{category.title}</span></>}
        </div>
        <h1>{category ? category.title : 'Каталог продукции'}</h1>
        <p>
          {category
            ? `${category.count} товаров в разделе. Подбор под заведение, отгрузка со склада за 1 день.`
            : '12 000 позиций: фарфор и керамика, стекло, столовые приборы, сервировка, бар, кухонный инвентарь, оборудование и химия.'}
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="catalog">
            <aside className={`filters${filtersOpen ? ' is-open' : ''}`}>
              <div className="filters__head">
                <strong style={{ fontSize: 14 }}>Фильтры</strong>
                <div style={{ display: 'flex', gap: 14 }}>
                  <button onClick={reset} style={{ border: 0, background: 'none', color: '#d55a29', fontSize: 12 }}>Сбросить</button>
                  <button className="filters__close" onClick={() => setFiltersOpen(false)}>Скрыть</button>
                </div>
              </div>

              {GROUPS.map((g) => (
                <div className={`filters__group${openGroup === g.key ? ' is-open' : ''}`} key={g.key}>
                  <button className="filters__label" onClick={() => setOpenGroup(openGroup === g.key ? '' : g.key)}>
                    {g.label}<i>+</i>
                  </button>

                  {g.price ? (
                    <div className="filters__price">
                      <input placeholder="от" value={price.from} onChange={(e) => setPrice((p) => ({ ...p, from: e.target.value }))} />
                      <input placeholder="до" value={price.to} onChange={(e) => setPrice((p) => ({ ...p, to: e.target.value }))} />
                    </div>
                  ) : (
                    <div className="filters__list">
                      {g.items.map((it) => (
                        <label key={it}>
                          <input type="checkbox" checked={picked[g.key]?.includes(it)} onChange={() => toggle(g.key, it)} />
                          {it}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </aside>

            <div>
              <div className="catalog__toolbar">
                <span className="catalog__count">
                  {list.length} {list.length === 1 ? 'товар' : 'товаров'}
                  {q && <> по запросу «{params.get('q')}»</>}
                </span>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="select filters-toggle" onClick={() => setFiltersOpen((v) => !v)}>
                    Фильтры ▾
                  </button>
                  <select className="select" value={sort} onChange={(e) => setParams((p) => { const n = new URLSearchParams(p); n.set('sort', e.target.value); return n })}>
                    {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>

              {list.length === 0 ? (
                <div className="cart__empty">
                  <h3>Ничего не найдено</h3>
                  <p>Попробуйте изменить запрос или сбросить фильтры — покажем все 12 000 позиций.</p>
                  <button className="btn" onClick={reset}>Сбросить фильтры</button>
                </div>
              ) : (
                <div className="products">
                  {list.map((p) => (
                    <article className="product" key={p.id}>
                      <Link to={`/product/${p.id}`} className="product__img"><img src={p.img} alt={p.name} /></Link>
                      <div className="product__body">
                        <Link to={`/product/${p.id}`} className="product__name">{p.name}</Link>
                        <div className="product__meta"><span>{p.brand}</span><span>·</span><span>{p.cat}</span></div>
                        <div className="product__price">{p.price.toLocaleString('ru-RU')} ₽</div>
                        <button className="product__add" onClick={() => add(p)}>Добавить в корзину</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
