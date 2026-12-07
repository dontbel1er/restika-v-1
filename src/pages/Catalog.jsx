import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  BRANDS,
  CATEGORIES,
  COLLECTIONS,
  PRODUCTS,
  SUBCATEGORIES,
} from "../data";
import ProductCard from "../components/ProductCard";
import Chevron from "../components/Chevron";

const GROUPS = [
  { key: "cat", label: "Категория", items: SUBCATEGORIES },
  {
    key: "type",
    label: "Тип товара",
    items: [
      "Фарфор",
      "Керамика",
      "Стекло",
      "Нержавеющая сталь",
      "Дерево",
      "Пластик",
    ],
  },
  { key: "price", label: "Цена", price: true },
  {
    key: "stock",
    label: "Наличие",
    items: ["В наличии", "Под заказ"],
  },
];

/** Процент скидки товара (0 - без скидки). */
const discountOf = (p) =>
  p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

const SORTS = [
  ["popular", "Сначала популярные"],
  ["cheap", "Сначала дешёвые"],
  ["expensive", "Сначала дорогие"],
  ["sale", "Со скидкой"],
  ["new", "Сначала новинки"],
];

/**
 * Правка №12-13: каталог - отдельная страница с фильтрами.
 * Разделение по линейкам (коллекциям) и категориям встроено в сайдбар:
 * «Линейка» - первый фильтр, «Категория» - второй, оба сужают список товаров.
 */
export default function Catalog() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const q = (params.get("q") || "").toLowerCase();
  const sort = params.get("sort") || "popular";

  // Несколько групп фильтров могут быть раскрыты одновременно.
  const [openGroups, setOpenGroups] = useState(["collection"]);
  const toggleGroup = (key) =>
    setOpenGroups((groups) =>
      groups.includes(key) ? groups.filter((g) => g !== key) : [...groups, key],
    );
  const [filtersOpen, setFiltersOpen] = useState(false);
  // На телефоне правки фильтров накапливаются и применяются по кнопке
  // «Применить»: пока черновик не подтверждён, список не меняется.
  const [draft, setDraft] = useState(null);
  // фильтры живут в URL - тогда они переживают переход на товар и возврат
  const readList = (key) => (params.get(key) || "").split(",").filter(Boolean);
  const [picked, setPicked] = useState({
    collection: readList("collection"),
    cat: readList("cat"),
    brand: readList("brand"),
    type: readList("type"),
    stock: readList("stock"),
  });
  const [price, setPrice] = useState({
    from: params.get("from") || "",
    to: params.get("to") || "",
  });

  // значения, которые сейчас редактируются: черновик, если он открыт
  const editPicked = draft ? draft.picked : picked;
  const editPrice = draft ? draft.price : price;

  // запись в черновик (на телефоне) или сразу в применённые значения (на ПК)
  const updatePicked = (updater) => {
    if (draft) setDraft((d) => ({ ...d, picked: updater(d.picked) }));
    else setPicked(updater);
  };
  const updatePrice = (updater) => {
    if (draft) setDraft((d) => ({ ...d, price: updater(d.price) }));
    else setPrice(updater);
  };

  // сохраняем фильтры в адресе страницы
  useEffect(() => {
    const n = new URLSearchParams(params);
    const put = (key, value) => {
      if (value) n.set(key, value);
      else n.delete(key);
    };
    put("collection", picked.collection.join(","));
    put("cat", picked.cat.join(","));
    put("brand", picked.brand.join(","));
    put("type", picked.type.join(","));
    put("stock", picked.stock.join(","));
    put("from", price.from);
    put("to", price.to);
    if (n.toString() !== params.toString()) setParams(n, { replace: true });
  }, [picked, price]);

  const category = CATEGORIES.find((c) => c.slug === slug);

  // Сколько товаров в каждой линейке - показываем счётчик у фильтра.
  const countInCollection = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      acc[p.collection] = (acc[p.collection] || 0) + 1;
    });
    return acc;
  }, []);

  // Бренды, которые реально есть в выбранных линейках, - иначе фильтр «Бренд» предлагает пустое.
  const brandsInScope = useMemo(() => {
    const scope = editPicked.collection.length
      ? PRODUCTS.filter((p) => editPicked.collection.includes(p.collection))
      : PRODUCTS;
    return [...new Set(scope.map((p) => p.brand))].sort();
  }, [editPicked.collection]);

  // Связи «линейка <-> бренд»: бренд входит в линейку, если в ней есть такой товар.
  const brandsByCollection = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      (acc[p.collection] = acc[p.collection] || new Set()).add(p.brand);
    });
    return acc;
  }, []);

  const collectionsByBrand = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      (acc[p.brand] = acc[p.brand] || new Set()).add(p.collection);
    });
    return acc;
  }, []);

  // Активна линейка: в ней есть хотя бы один из выбранных брендов (или бренды не выбраны).
  const collectionAllowed = (id) => {
    if (!editPicked.brand.length) return true;
    const brands = brandsByCollection[id];
    return !!brands && editPicked.brand.some((b) => brands.has(b));
  };

  // Активен бренд: он есть хотя бы в одной из выбранных линеек (или линейки не выбраны).
  const brandAllowed = (brand) => {
    if (!editPicked.collection.length) return true;
    return editPicked.collection.some((id) =>
      brandsByCollection[id]?.has(brand),
    );
  };

  const list = useMemo(() => {
    let out = PRODUCTS.slice();
    if (q) {
      out = out.filter((p) => {
        const coll = COLLECTIONS.find((c) => c.id === p.collection);
        return (
          p.name.toLowerCase().includes(q) ||
          p.cat.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (coll && coll.title.toLowerCase().includes(q))
        );
      });
    }
    if (slug) {
      const cat = CATEGORIES.find((c) => c.slug === slug);
      if (cat) out = out.filter((p) => p.cat === cat.title);
    }
    if (picked.collection.length)
      out = out.filter((p) => picked.collection.includes(p.collection));
    if (picked.brand.length)
      out = out.filter((p) => picked.brand.includes(p.brand));
    if (picked.cat.length) out = out.filter((p) => picked.cat.includes(p.cat));
    if (price.from) out = out.filter((p) => p.price >= Number(price.from));
    if (price.to) out = out.filter((p) => p.price <= Number(price.to));
    if (sort === "cheap") out.sort((a, b) => a.price - b.price);
    if (sort === "expensive") out.sort((a, b) => b.price - a.price);
    if (sort === "sale") out.sort((a, b) => discountOf(b) - discountOf(a));
    if (sort === "new") out.sort((a, b) => b.id - a.id);
    return out;
  }, [q, slug, picked, price, sort]);

  const toggle = (group, value) =>
    updatePicked((p) => ({
      ...p,
      [group]: p[group].includes(value)
        ? p[group].filter((v) => v !== value)
        : [...p[group], value],
    }));

  // Выбор линейки: снимаем бренды, которых в ней нет.
  const toggleCollection = (id) => {
    updatePicked((p) => {
      const next = p.collection.includes(id)
        ? p.collection.filter((v) => v !== id)
        : [...p.collection, id];
      const brands = brandsByCollection[id] || new Set();
      return {
        ...p,
        collection: next,
        brand: next.length ? p.brand.filter((b) => brands.has(b)) : p.brand,
      };
    });
  };

  // Выбор бренда: снимаем линейки, в которых его нет.
  const toggleBrand = (brand) => {
    updatePicked((p) => {
      const next = p.brand.includes(brand)
        ? p.brand.filter((v) => v !== brand)
        : [...p.brand, brand];
      const collections = collectionsByBrand[brand] || new Set();
      return {
        ...p,
        brand: next,
        collection: next.length
          ? p.collection.filter((c) => collections.has(c))
          : p.collection,
      };
    });
  };

  // Сброс фильтров - с подтверждением, чтобы случайный клик не снёс подборку.
  // Заодно закрываем все раскрытые группы фильтров.
  const reset = (ask = true) => {
    if (ask && !window.confirm("Сбросить все выбранные фильтры?")) return;
    const empty = { collection: [], cat: [], brand: [], type: [], stock: [] };
    setPicked(empty);
    setPrice({ from: "", to: "" });
    if (draft) setDraft({ picked: empty, price: { from: "", to: "" } });
    setParams({});
    // после сброса открыта только «Линейка», остальные группы закрыты
    setOpenGroups(["collection"]);
  };

  // Панель фильтров на телефоне: правки копятся, «Применить» фиксирует их
  const openFilters = () => {
    setFiltersOpen(true);
    setDraft({ picked, price });
  };
  const applyFilters = () => {
    if (draft) {
      setPicked(draft.picked);
      setPrice(draft.price);
    }
    setDraft(null);
    setFiltersOpen(false);
  };
  const cancelFilters = () => {
    setDraft(null);
    setFiltersOpen(false);
  };
  const toggleFilters = () => {
    if (filtersOpen) cancelFilters();
    else openFilters();
  };

  const selectedCollections = COLLECTIONS.filter((c) =>
    picked.collection.includes(c.id),
  );

  return (
    <>
      <div className="container page-head">
        <div className="breadcrumbs">
          <Link to="/" className="breadcrumbs__home" aria-label="На главную">
            <Chevron />
          </Link>
        </div>
        <h1>{category ? category.title : "Каталог продукции"}</h1>
        <p>
          {category
            ? `${category.count} товаров в разделе. Подбор под заведение, отгрузка со склада за 1 день.`
            : "12 000 позиций: фарфор и керамика, стекло, столовые приборы, сервировка, бар, кухонный инвентарь, оборудование и химия."}
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="catalog">
            <aside className={`filters${filtersOpen ? " is-open" : ""}`}>
              <div className="filters__head">
                <strong style={{ fontSize: 14 }}>Фильтры</strong>
                <div style={{ display: "flex", gap: 14 }}>
                  <button
                    onClick={() => reset(true)}
                    style={{
                      border: 0,
                      background: "none",
                      color: "#d55a29",
                      fontSize: 12,
                    }}
                  >
                    Сбросить
                  </button>
                  <button className="filters__close" onClick={cancelFilters}>
                    Скрыть
                  </button>
                </div>
              </div>

              {/* Линейка - первый уровень разделения каталога */}
              <div
                className={`filters__group${openGroups.includes("collection") ? " is-open" : ""}`}
              >
                <button
                  className="filters__label"
                  onClick={() => toggleGroup("collection")}
                >
                  Линейка<i>+</i>
                </button>
                <div className="filters__list">
                  {COLLECTIONS.map((c) => {
                    const allowed = collectionAllowed(c.id);
                    return (
                      <label
                        key={c.id}
                        className={allowed ? "" : "is-disabled"}
                        title={
                          allowed ? "" : "В этой линейке нет выбранного бренда"
                        }
                      >
                        <input
                          type="checkbox"
                          disabled={!allowed}
                          checked={editPicked.collection.includes(c.id)}
                          onChange={() => toggleCollection(c.id)}
                        />
                        <img className="filters__thumb" src={c.img} alt="" />
                        <span className="filters__name">{c.title}</span>
                        <span className="filters__count">
                          {countInCollection[c.id] || 0}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Бренд — сразу под линейкой, связан с ней */}
              <div
                className={`filters__group${openGroups.includes("brand") ? " is-open" : ""}`}
              >
                <button
                  className="filters__label"
                  onClick={() => toggleGroup("brand")}
                >
                  Бренд<i>+</i>
                </button>
                <div className="filters__list">
                  {BRANDS.map((b) => {
                    const allowed = brandAllowed(b);
                    return (
                      <label
                        key={b}
                        className={allowed ? "" : "is-disabled"}
                        title={
                          allowed ? "" : "Этого бренда нет в выбранных линейках"
                        }
                      >
                        <input
                          type="checkbox"
                          disabled={!allowed}
                          checked={editPicked.brand.includes(b)}
                          onChange={() => toggleBrand(b)}
                        />
                        {b}
                      </label>
                    );
                  })}
                </div>
              </div>

              {GROUPS.map((g) => (
                <div
                  className={`filters__group${openGroups.includes(g.key) ? " is-open" : ""}`}
                  key={g.key}
                >
                  <button
                    className="filters__label"
                    onClick={() => toggleGroup(g.key)}
                  >
                    {g.label}
                    <i>+</i>
                  </button>

                  {g.price ? (
                    <div className="filters__price">
                      <input
                        placeholder="от"
                        value={editPrice.from}
                        onChange={(e) =>
                          updatePrice((p) => ({ ...p, from: e.target.value }))
                        }
                      />
                      <input
                        placeholder="до"
                        value={editPrice.to}
                        onChange={(e) =>
                          updatePrice((p) => ({ ...p, to: e.target.value }))
                        }
                      />
                    </div>
                  ) : g.key === "brand" ? (
                    <div className="filters__list">
                      {brandsInScope.map((it) => (
                        <label key={it}>
                          <input
                            type="checkbox"
                            checked={editPicked.brand.includes(it)}
                            onChange={() => toggle("brand", it)}
                          />
                          {it}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="filters__list">
                      {g.items.map((it) => (
                        <label key={it}>
                          <input
                            type="checkbox"
                            checked={editPicked[g.key]?.includes(it)}
                            onChange={() => toggle(g.key, it)}
                          />
                          {it}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* На телефоне изменения фильтров подтверждаются кнопкой */}
              <div className="filters__apply-bar">
                <button className="btn filters__apply" onClick={applyFilters}>
                  Применить
                </button>
              </div>
            </aside>

            <div>
              <div className="catalog__toolbar">
                <span className="catalog__count">
                  {list.length} {list.length === 1 ? "товар" : "товаров"}
                  {q && <> по запросу «{params.get("q")}»</>}
                </span>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="select filters-toggle"
                    onClick={toggleFilters}
                  >
                    Фильтры ▾
                  </button>
                  <select
                    className="select"
                    value={sort}
                    onChange={(e) =>
                      setParams((p) => {
                        const n = new URLSearchParams(p);
                        n.set("sort", e.target.value);
                        return n;
                      })
                    }
                  >
                    {SORTS.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Хлебные крошки: выбранные линейки и категории */}
              {(selectedCollections.length > 0 || picked.cat.length > 0) && (
                <div className="catalog__chips">
                  {selectedCollections.map((c) => (
                    <button
                      key={c.id}
                      className="catalog__chip"
                      onClick={() => toggle("collection", c.id)}
                    >
                      {c.title}
                      <i>×</i>
                    </button>
                  ))}
                  {picked.cat.map((c) => (
                    <button
                      key={c}
                      className="catalog__chip"
                      onClick={() => toggle("cat", c)}
                    >
                      {c}
                      <i>×</i>
                    </button>
                  ))}
                </div>
              )}

              {list.length === 0 ? (
                <div className="cart__empty">
                  <h3>Ничего не найдено</h3>
                  <p>
                    Попробуйте изменить запрос или сбросить фильтры - покажем
                    все 12 000 позиций.
                  </p>
                  <button className="btn" onClick={() => reset(true)}>
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                <div className="products">
                  {list.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      linkState={{
                        from: "/catalog",
                        back: location.pathname + location.search,
                      }}
                      extra={
                        <span className="product__coll">
                          {
                            COLLECTIONS.find((c) => c.id === p.collection)
                              ?.title
                          }
                        </span>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
