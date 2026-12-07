import { useCallback, useEffect, useRef, useState } from "react";
import { BRAND_TILES } from "../data";
import CandyBoxIcon from "./CandyBoxIcon";

const GAP = 12;
const AUTO_MS = 4000;

/**
 * Правка №7: бренды - логотипы с названиями.
 * Лента прокручивается сама со временем, вручную - стрелками или перетаскиванием.
 * У логотипа есть hover, у подписи - нет.
 */
export default function Brands() {
  const viewportRef = useRef(null);
  const drag = useRef({ on: false, x: 0, scroll: 0 });
  const [tileWidth, setTileWidth] = useState(0);

  // сколько плиток помещается в строку
  const perView = () => {
    const w = window.innerWidth;
    if (w <= 760) return 2;
    if (w <= 1100) return 3;
    return 4;
  };

  const metrics = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return null;
    const tile = (vp.clientWidth - (perView() - 1) * GAP) / perView();
    const step = tile + GAP;
    // конец первого прохода - дальше начинается его копия, поэтому переход бесшовный
    const limit = Math.max(0, BRAND_TILES.length * step - GAP - vp.clientWidth);
    return { vp, tile, step, limit };
  }, []);

  // ширина плитки - по фактической ширине ленты (4/3/2 плитки в строке)
  useEffect(() => {
    const update = () => {
      const vp = viewportRef.current;
      if (!vp) return;
      const w = (vp.clientWidth - (perView() - 1) * GAP) / perView();
      setTileWidth(Math.round(w));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // автопрокрутка
  useEffect(() => {
    const id = setInterval(() => {
      const m = metrics();
      if (!m || drag.current.on) return;
      const { vp, step, limit } = m;
      if (vp.scrollLeft >= limit - 2) vp.scrollTo({ left: 0 });
      else vp.scrollBy({ left: step, behavior: "smooth" });
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [metrics]);

  const move = (dir) => {
    const m = metrics();
    if (!m) return;
    const { vp, step, limit } = m;
    const next = vp.scrollLeft + dir * step;
    if (next <= 0) vp.scrollTo({ left: 0, behavior: "smooth" });
    else if (next >= limit - 2) vp.scrollTo({ left: 0 });
    else vp.scrollTo({ left: next, behavior: "smooth" });
  };

  // ручное перетаскивание
  const onPointerDown = (e) => {
    const vp = viewportRef.current;
    // на тач-устройствах работает нативный свайп - перехватывать его нельзя
    if (!vp || e.pointerType === "touch") return;
    drag.current = { on: true, x: e.clientX, scroll: vp.scrollLeft };
    vp.classList.add("is-dragging");
  };
  const onPointerMove = (e) => {
    const vp = viewportRef.current;
    if (!vp || !drag.current.on) return;
    vp.scrollLeft = drag.current.scroll - (e.clientX - drag.current.x);
  };
  const onPointerUp = () => {
    drag.current.on = false;
    viewportRef.current?.classList.remove("is-dragging");
  };

  // набор повторяем дважды - лента прокручивается по кругу без остановки
  const loop = [...BRAND_TILES, ...BRAND_TILES];

  return (
    <section className="section section--white" id="brands">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">Бренды</span>
          <h2>Бренды, которые уже завоевали сердца тысячи клиентов</h2>
          <p>
            Мы официальный дистрибьютор - по всей России действует гарантия и
            сервис производителей.
          </p>
        </div>

        <div className="brands__bar">
          <button
            className="brands__arrow brands__arrow--prev"
            onClick={() => move(-1)}
            aria-label="Предыдущие бренды"
          >
            ‹
          </button>

          <div
            className="brands__viewport"
            ref={viewportRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="brands__track">
              {loop.map((b, i) => (
                <div
                  className="brand-tile"
                  key={`${b.name}-${i}`}
                  style={tileWidth ? { width: tileWidth } : undefined}
                >
                  <div className="brand">
                    <img src={`/img/${b.file}`} alt={b.name} />
                  </div>
                  <span className="brand-tile__name">{b.name}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            className="brands__arrow brands__arrow--next"
            onClick={() => move(1)}
            aria-label="Следующие бренды"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
