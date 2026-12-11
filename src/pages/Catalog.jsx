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
  MATERIALS,
  PRODUCTS,
  SIZES,
  SUBCATEGORIES,
  SUBCATS_BY_CAT,
  WEIGHT_MAX,
  WEIGHT_MIN,
} from "../data";
import ProductCard from "../components/ProductCard";
import Chevron from "../components/Chevron";
import RangeSlider from "../components/RangeSlider";
import ConfirmDialog from "../components/ConfirmDialog";

const GROUPS = [
  { key: "material", label: "Материал товара", items: MATERIALS },
  { key: "weight", label: "Вес", weight: true },
  { key: "size", label: "Размер", items: SIZES },
  { key: "price", label: "Цена", price: true },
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
  const [openGroups, setOpenGroups] = useState(["cat"]);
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
    sub: readList("sub"),
    brand: readList("brand"),
    material: readList("material"),
    size: readList("size"),
  });
  const [price, setPrice] = useState({
    from: params.get("from") || "",
    to: params.get("to") || "",
  });
  // вес - числовой диапазон в килограммах (ползунок + поля «от/до»)
  const [weight, setWeight] = useState({
    from: params.get("wfrom") || "",
    to: params.get("wto") || "",
  });
  // «В наличии» - один boolean-чекбокс: только товары со склада
  const [stock, setStock] = useState(params.get("stock") === "1");

  // значения, которые сейчас редактируются: черновик, если он открыт
  const editPicked = draft ? draft.picked : picked;
  const editPrice = draft ? draft.price : price;
  const editWeight = draft ? draft.weight : weight;
  const editStock = draft ? draft.stock : stock;

  // запись в черновик (на телефоне) или сразу в применённые значения (на ПК)
  const updatePicked = (updater) => {
    if (draft) setDraft((d) => ({ ...d, picked: updater(d.picked) }));
    else setPicked(updater);
  };
  const updatePrice = (updater) => {
    if (draft) setDraft((d) => ({ ...d, price: updater(d.price) }));
    else setPrice(updater);
  };
  const updateWeight = (updater) => {
    if (draft) setDraft((d) => ({ ...d, weight: updater(d.weight) }));
    else setWeight(updater);
  };
  const updateStock = (updater) => {
    if (draft) setDraft((d) => ({ ...d, stock: updater(d.stock) }));
    else setStock(updater);
  };

  // Переход из меню шапки (?cat=...) - отмечаем категорию в фильтре.
  // Каждый следующий выбор заменяет предыдущий, а не добавляет вторую.
  const catParam = params.get("cat") || "";
  useEffect(() => {
    const cats = catParam ? catParam.split(",").filter(Boolean) : [];
    setPicked((p) => {
      if (p.cat.join("|") === cats.join("|")) return p;
      const next = { ...p, cat: cats };
      // подкатегории и бренды приходят в согласии с новой категорией
      const allowedSubs = new Set(cats.flatMap((c) => SUBCATS_BY_CAT[c] || []));
      next.sub = p.sub.filter((sc) => allowedSubs.has(sc));
      return next;
    });
  }, [catParam]);

  // сохраняем фильтры в адресе страницы
  useEffect(() => {
    const n = new URLSearchParams(params);
    const put = (key, value) => {
      if (value) n.set(key, value);
      else n.delete(key);
    };
    put("collection", picked.collection.join(","));
    put("cat", picked.cat.join(","));
    put("sub", picked.sub.join(","));
    put("brand", picked.brand.join(","));
    put("material", picked.material.join(","));
    put("size", picked.size.join(","));
    put("from", price.from);
    put("to", price.to);
    put("wfrom", weight.from);
    put("wto", weight.to);
    put("stock", stock ? "1" : "");
    if (n.toString() !== params.toString()) setParams(n, { replace: true });
  }, [picked, price, weight, stock]);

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

  // Подкатегории в выбранных категориях. Недоступные тоже показываем -
  // с подсказкой, почему их нельзя выбрать.
  const subcatsInScope = useMemo(() => {
    const cats = editPicked.cat;
    const all = cats.length
      ? [...new Set(cats.flatMap((c) => SUBCATS_BY_CAT[c] || []))]
      : [...new Set(Object.values(SUBCATS_BY_CAT).flat())];
    // серию показываем, только если в выбранных категориях есть товары
    // с этой серией - иначе выбор даёт пустой список
    const live = new Set(
      PRODUCTS.filter(
        (p) => p.sub && (!cats.length || cats.includes(p.cat)),
      ).map((p) => p.sub),
    );
    return all.filter((sc) => live.has(sc)).sort();
  }, [editPicked.cat]);

  // Сколько товаров у серии - по этим данным считаем, какие бренды
  // и линейки доступны внутри выбранной серии.
  const countBySub = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      if (!p.sub) return;
      acc[p.sub] = (acc[p.sub] || 0) + 1;
    });
    return acc;
  }, []);

  // Бренды, у которых есть товары в выбранных сериях.
  const brandsWithSub = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      if (!p.sub) return;
      (acc[p.sub] = acc[p.sub] || new Set()).add(p.brand);
    });
    return acc;
  }, []);

  // Категории, которым принадлежит подкатегория (обратная к SUBCATS_BY_CAT).
  const catsBySub = useMemo(() => {
    const acc = {};
    Object.entries(SUBCATS_BY_CAT).forEach(([cat, subs]) => {
      subs.forEach((sc) => {
        (acc[sc] = acc[sc] || []).push(cat);
      });
    });
    return acc;
  }, []);

  // Бренды, у которых есть выбранная подкатегория: считаем по товарам.
  const brandsBySub = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      if (!p.sub) return;
      (acc[p.sub] = acc[p.sub] || new Set()).add(p.brand);
    });
    return acc;
  }, []);

  // Активна линейка: в ней есть хотя бы один из выбранных брендов (или бренды не выбраны).
  const collectionAllowed = (id) => {
    if (!editPicked.brand.length) return true;
    const brands = brandsByCollection[id];
    return !!brands && editPicked.brand.some((b) => brands.has(b));
  };

  // Активна подкатегория: она принадлежит выбранной категории.
  const subcatAllowed = (sub) => {
    const cats = catsBySub[sub] || [];
    if (!editPicked.cat.length) return false;
    return cats.some((c) => editPicked.cat.includes(c));
  };

  // Почему подкатегорию нельзя выбрать - показываем подсказкой.
  const subcatHint = (sub) => {
    if (!editPicked.cat.length) {
      return "Сначала выберите категорию";
    }
    return subcatAllowed(sub)
      ? ""
      : "Подкатегория относится к другой категории";
  };

  // Активен бренд: он есть хотя бы в одной из выбранных линеек (или линейки
  // не выбраны) и у него есть товары в выбранных сериях.
  const brandAllowed = (brand) => {
    if (editPicked.collection.length) {
      const inLine = editPicked.collection.some((id) =>
        brandsByCollection[id]?.has(brand),
      );
      if (!inLine) return false;
    }
    if (editPicked.sub.length) {
      const inSub = editPicked.sub.some((sc) => brandsWithSub[sc]?.has(brand));
      if (!inSub) return false;
    }
    return true;
  };

  // Почему бренд недоступен - показываем подсказкой.
  const brandHint = (brand) => {
    if (editPicked.sub.length) {
      const inSub = editPicked.sub.some((sc) => brandsWithSub[sc]?.has(brand));
      if (!inSub) return "Нет таких товаров в выбранных подкатегориях";
    }
    if (editPicked.collection.length) {
      const inLine = editPicked.collection.some((id) =>
        brandsByCollection[id]?.has(brand),
      );
      if (!inLine) return "Этого бренда нет в выбранных линейках";
    }
    return "";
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
    if (picked.sub.length) out = out.filter((p) => picked.sub.includes(p.sub));
    if (picked.material.length)
      out = out.filter((p) => picked.material.includes(p.material));
    if (picked.size.length)
      out = out.filter((p) => picked.size.includes(p.size));
    if (stock) out = out.filter((p) => p.stock > 0);
    if (price.from) out = out.filter((p) => p.price >= Number(price.from));
    if (price.to) out = out.filter((p) => p.price <= Number(price.to));
    // вес: числовой диапазон в килограммах
    const wFrom = weight.from === "" ? WEIGHT_MIN : Number(weight.from);
    const wTo = weight.to === "" ? WEIGHT_MAX : Number(weight.to);
    if (wFrom > WEIGHT_MIN || wTo < WEIGHT_MAX)
      out = out.filter((p) => p.weightKg >= wFrom && p.weightKg <= wTo);
    if (sort === "cheap") out.sort((a, b) => a.price - b.price);
    if (sort === "expensive") out.sort((a, b) => b.price - a.price);
    if (sort === "sale") out.sort((a, b) => discountOf(b) - discountOf(a));
    if (sort === "new") out.sort((a, b) => b.id - a.id);
    return out;
  }, [q, slug, picked, price, weight, stock, sort]);

  const toggle = (group, value) =>
    updatePicked((p) => {
      const next = {
        ...p,
        [group]: p[group].includes(value)
          ? p[group].filter((v) => v !== value)
          : [...p[group], value],
      };
      // категория и подкатегория связаны: меняем категорию - убираем чужие подкатегории
      if (group === "cat") {
        const cats = next.cat.length ? next.cat : [];
        next.sub = p.sub.filter((sc) =>
          cats.some((c) => (SUBCATS_BY_CAT[c] || []).includes(sc)),
        );
      }
      return next;
    });

  // Вес: числовой диапазон в килограммах (для ползунка и полей «от/до»)
  const numOr = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n)
      ? Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, n))
      : fallback;
  };
  const wFrom =
    editWeight.from === "" ? WEIGHT_MIN : numOr(editWeight.from, WEIGHT_MIN);
  const wTo =
    editWeight.to === "" ? WEIGHT_MAX : numOr(editWeight.to, WEIGHT_MAX);

  // Ползунок и поля работают с одним диапазоном: пустое значение = граница
  const setWeightRange = (from, to) =>
    updateWeight(() => ({
      from: from <= WEIGHT_MIN ? "" : String(Number(from.toFixed(2))),
      to: to >= WEIGHT_MAX ? "" : String(Number(to.toFixed(2))),
    }));

  // Выбор линейки: снимаем бренды, которых в ней нет.
  const toggleCollection = (id) => {
    updatePicked((p) => {
      const next = p.collection.includes(id)
        ? p.collection.filter((v) => v !== id)
        : [...p.collection, id];
      const brands = brandsByCollection[id] || new Set();
      const nextBrand = next.length
        ? p.brand.filter((b) => brands.has(b))
        : p.brand;
      // серии, которых в выбранных линейках нет, отпадают
      const nextSub = p.sub.filter((sc) =>
        nextBrand.some((b) => brandsWithSub[sc]?.has(b)),
      );
      return {
        ...p,
        collection: next,
        brand: nextBrand,
        sub: nextSub,
      };
    });
  };

  // Выбор бренда: снимаем линейки, в которых его нет.
  // Выбор подкатегории: подтягивает её бренд и категорию.
  const toggleSub = (sub) => {
    const brands = [...(brandsBySub[sub] || [])];
    const cats = catsBySub[sub] || [];
    updatePicked((p) => {
      const nextSub = p.sub.includes(sub)
        ? p.sub.filter((v) => v !== sub)
        : [...p.sub, sub];
      if (!nextSub.length) {
        return { ...p, sub: nextSub };
      }
      // категория серии добавляется к выбранным
      const nextCat = [...p.cat];
      cats.forEach((c) => {
        if (!nextCat.includes(c)) nextCat.push(c);
      });
      // бренды без выбранной серии отпадают
      const nextBrand = p.brand.filter((b) => brands.includes(b));
      return {
        ...p,
        sub: nextSub,
        cat: nextCat,
        brand: nextBrand,
      };
    });
  };

  // Выбор бренда: снимает линейки, в которых его нет.
  const toggleBrand = (brand) => {
    updatePicked((p) => {
      const next = p.brand.includes(brand)
        ? p.brand.filter((v) => v !== brand)
        : [...p.brand, brand];
      const collections = collectionsByBrand[brand] || new Set();
      // серии, которых у выбранного бренда нет, отпадают
      const nextSub = p.sub.filter((sc) => brandsWithSub[sc]?.has(brand));
      return {
        ...p,
        brand: next,
        sub: nextSub,
        collection: next.length
          ? p.collection.filter((c) => collections.has(c))
          : p.collection,
      };
    });
  };

  // Сброс фильтров - с подтверждением, чтобы случайный клик не снёс подборку.
  // Заодно закрываем все раскрытые группы фильтров.
  const doReset = () => {
    const empty = {
      collection: [],
      cat: [],
      sub: [],
      brand: [],
      material: [],
      size: [],
    };
    setPicked(empty);
    setPrice({ from: "", to: "" });
    setWeight({ from: "", to: "" });
    setStock(false);
    if (draft)
      setDraft({
        picked: empty,
        price: { from: "", to: "" },
        weight: { from: "", to: "" },
        stock: false,
      });
    setParams({});
    // после сброса открыта только «Категория», остальные группы закрыты
    setOpenGroups(["cat"]);
  };

  // Диалог подтверждения в стиле сайта (вместо браузерного alert)
  const [confirmReset, setConfirmReset] = useState(false);
  const reset = (ask = true) => {
    if (ask) setConfirmReset(true);
    else doReset();
  };

  // Панель фильтров на телефоне: правки копятся, «Применить» фиксирует их
  const openFilters = () => {
    setFiltersOpen(true);
    setDraft({ picked, price, weight, stock });
  };
  const applyFilters = () => {
    if (draft) {
      setPicked(draft.picked);
      setPrice(draft.price);
      setWeight(draft.weight);
      setStock(draft.stock);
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
    <div className="catalog-page">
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

              {/* Категория — первый фильтр, внутри него вложена подкатегория */}
              <div
                className={`filters__group${openGroups.includes("cat") ? " is-open" : ""}`}
                data-group="cat"
              >
                <button
                  className="filters__label"
                  onClick={() => toggleGroup("cat")}
                >
                  Категория<i>+</i>
                </button>
                <div className="filters__list">
                  {SUBCATEGORIES.map((c) => (
                    <label key={c}>
                      <input
                        type="checkbox"
                        checked={editPicked.cat.includes(c)}
                        onChange={() => toggle("cat", c)}
                      />
                      {c}
                    </label>
                  ))}

                  {/* вложенный уровень: подкатегория внутри категории */}
                  <div
                    className={`filters__nested${openGroups.includes("sub") ? " is-open" : ""}`}
                  >
                    <button
                      className="filters__nested-label"
                      onClick={() => toggleGroup("sub")}
                    >
                      Подкатегория<i>+</i>
                    </button>
                    {!editPicked.cat.length && (
                      <p className="filters__nested-hint">
                        Подкатегории относятся к категории, выберите её выше,
                        чтобы уточнить подбор.
                      </p>
                    )}
                    <div className="filters__nested-list">
                      {subcatsInScope.map((sc) => {
                        const allowed = subcatAllowed(sc);
                        const n = countBySub[sc] || 0;
                        return (
                          <label
                            key={sc}
                            className={allowed ? "" : "is-disabled"}
                            title={subcatHint(sc)}
                          >
                            <input
                              type="checkbox"
                              disabled={!allowed}
                              checked={editPicked.sub.includes(sc)}
                              onChange={() => toggleSub(sc)}
                            />
                            {sc}
                            <span className="filters__count">{n}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Бренд — подкатегории закреплены за ним */}
              <div
                className={`filters__group${openGroups.includes("brand") ? " is-open" : ""}`}
                data-group="brand"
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
                        title={brandHint(b)}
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

              {/* Линейка — связана с брендом */}
              <div
                className={`filters__group${openGroups.includes("collection") ? " is-open" : ""}`}
                data-group="collection"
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

              {GROUPS.map((g) => (
                <div
                  className={`filters__group${openGroups.includes(g.key) ? " is-open" : ""}`}
                  key={g.key}
                  data-group={g.key}
                >
                  <button
                    className="filters__label"
                    onClick={() => toggleGroup(g.key)}
                  >
                    {g.label}
                    <i>+</i>
                  </button>

                  {g.weight ? (
                    <div className="filters__weight">
                      <RangeSlider
                        min={WEIGHT_MIN}
                        max={WEIGHT_MAX}
                        step={0.1}
                        value={[wFrom, wTo]}
                        onChange={([a, b]) => setWeightRange(a, b)}
                        label="Вес"
                        format={(v) => `${v} кг`}
                      />
                      <input
                        className="filters__weight-num"
                        type="number"
                        inputMode="decimal"
                        placeholder="от"
                        min={WEIGHT_MIN}
                        max={WEIGHT_MAX}
                        step={0.1}
                        value={editWeight.from}
                        onChange={(e) =>
                          updateWeight((w) => ({ ...w, from: e.target.value }))
                        }
                        onBlur={(e) => {
                          // «от» не может быть больше «до»
                          const v = Number(e.target.value);
                          if (!Number.isFinite(v)) return;
                          const limit = wTo === "" ? WEIGHT_MAX : Number(wTo);
                          updateWeight((w) => ({
                            ...w,
                            from:
                              v > limit
                                ? String(Number(limit.toFixed(2)))
                                : w.from,
                          }));
                        }}
                        aria-label="Вес от"
                      />
                      <input
                        className="filters__weight-num"
                        type="number"
                        inputMode="decimal"
                        placeholder="до"
                        min={WEIGHT_MIN}
                        max={WEIGHT_MAX}
                        step={0.1}
                        value={editWeight.to}
                        onChange={(e) =>
                          updateWeight((w) => ({ ...w, to: e.target.value }))
                        }
                        onBlur={(e) => {
                          // «до» не может быть меньше «от»
                          const v = Number(e.target.value);
                          if (!Number.isFinite(v)) return;
                          const limit =
                            wFrom === "" ? WEIGHT_MIN : Number(wFrom);
                          updateWeight((w) => ({
                            ...w,
                            to:
                              v < limit
                                ? String(Number(limit.toFixed(2)))
                                : w.to,
                          }));
                        }}
                        aria-label="Вес до"
                      />
                    </div>
                  ) : g.price ? (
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

              {/* Наличие — один boolean-чекбокс: только товары со склада */}
              <div
                className={`filters__group${openGroups.includes("stock") ? " is-open" : ""}`}
                data-group="stock"
              >
                <button
                  className="filters__label"
                  onClick={() => toggleGroup("stock")}
                >
                  Наличие<i>+</i>
                </button>
                <div className="filters__list">
                  <label>
                    <input
                      type="checkbox"
                      checked={editStock}
                      onChange={() => updateStock((v) => !v)}
                    />
                    В наличии
                  </label>
                </div>
              </div>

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

      {confirmReset && (
        <ConfirmDialog
          title="Сбросить фильтры?"
          message="Все выбранные категории, бренды, линейки и параметры будут сняты."
          confirmText="Сбросить"
          cancelText="Оставить"
          onConfirm={() => {
            setConfirmReset(false);
            doReset();
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  );
}
