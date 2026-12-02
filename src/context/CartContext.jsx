import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartCtx = createContext(null)
const STORAGE_KEY = 'restika_cart_v1'

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Корзина живёт в localStorage, поэтому не обнуляется при переходе
 * между страницами/перезагрузке (правка №6 из брифа).
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(readStorage)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* приватный режим — просто не сохраняем */
    }
  }, [items])

  // синхронизация между вкладками
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setItems(readStorage())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0)
    const sum = items.reduce((s, i) => s + i.qty * i.price, 0)
    const add = (product) =>
      setItems((prev) => {
        const found = prev.find((p) => p.id === product.id)
        if (found) return prev.map((p) => (p.id === product.id ? { ...p, qty: p.qty + 1 } : p))
        return [...prev, { ...product, qty: 1 }]
      })
    const remove = (id) => setItems((prev) => prev.filter((p) => p.id !== id))
    const setQty = (id, qty) =>
      setItems((prev) =>
        qty <= 0 ? prev.filter((p) => p.id !== id) : prev.map((p) => (p.id === id ? { ...p, qty } : p)),
      )
    const clear = () => setItems([])
    return { items, count, sum, add, remove, setQty, clear }
  }, [items])

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}

export function useCart() {
  const ctx = useContext(CartCtx)
  if (!ctx) throw new Error('useCart должен вызываться внутри CartProvider')
  return ctx
}
