import { useEffect } from "react";

const PRESSABLE = [
  // крупные карточки и блоки
  ".product",
  ".cat",
  ".strength",
  ".brand",
  ".review",
  ".faq__q",
  ".mobile-menu__item",
  // кнопки и элементы управления
  ".btn",
  ".product__add",
  ".burger",
  ".search-toggle",
  ".cart-btn",
  ".auth-link",
  ".wish-btn",
  ".hero__dot",
  ".social",
  ".catalog__chip",
  ".modal__option",
  ".header__phone",
  ".pwa-install__close",
  ".cart__remove",
  // ссылки
  ".link-underline",
  ".breadcrumbs a",
  ".catalog__crumbs a",
  ".footer li a",
  ".footer__contacts a",
  ".footer__bottom a",
  ".contacts__phone",
  ".contacts__rows a",
  ".search__hint li",
].join(", ");

/**
 * Тактильный отклик на тач-устройствах: там нет hover, поэтому вместо него
 * элемент при нажатии слегка увеличивается (класс .is-pressed).
 * На устройствах с курсором ничего не меняется - там работает обычный hover.
 */
export function usePressFeedback() {
  useEffect(() => {
    let pressed = null;

    const clear = () => {
      if (pressed) {
        pressed.classList.remove("is-pressed");
        pressed = null;
      }
    };

    const onDown = (e) => {
      // отклик только в мобильной ширине: на широком экране работает обычный hover
      if (window.innerWidth > 760) return;
      const el =
        e.target instanceof Element ? e.target.closest(PRESSABLE) : null;
      if (!el) return;
      pressed = el;
      el.classList.add("is-pressed");
    };

    const onUp = () => clear();

    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("blur", clear);
    document.addEventListener("scroll", clear, {
      passive: true,
      capture: true,
    });

    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("scroll", clear, true);
    };
  }, []);
}
