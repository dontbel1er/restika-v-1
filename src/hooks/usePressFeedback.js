import { useEffect } from 'react'

const PRESSABLE =
  '.product, .cat, .strength, .brand, .promo, .review, .mobile-menu__item, .faq__q, .btn, .product__add, .burger, .search-toggle, .cart-btn'

/**
 * Тактильный отклик на тач-устройствах: там нет hover, поэтому вместо него
 * элемент при нажатии слегка увеличивается (класс .is-pressed).
 * На устройствах с курсором ничего не меняется — там работает обычный hover.
 */
export function usePressFeedback() {
  useEffect(() => {
    let pressed = null

    const clear = () => {
      if (pressed) {
        pressed.classList.remove('is-pressed')
        pressed = null
      }
    }

    const onDown = (e) => {
      if (e.pointerType === 'mouse') return
      const el = e.target instanceof Element ? e.target.closest(PRESSABLE) : null
      if (!el) return
      pressed = el
      el.classList.add('is-pressed')
    }

    const onUp = () => clear()

    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('pointercancel', onUp, { passive: true })
    window.addEventListener('blur', clear)
    document.addEventListener('scroll', clear, { passive: true, capture: true })

    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onUp)
      window.removeEventListener('blur', clear)
      document.removeEventListener('scroll', clear, true)
    }
  }, [])
}
