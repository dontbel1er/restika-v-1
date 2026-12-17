import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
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
  WEIGHT_MAX,
  WEIGHT_MIN,
} from "../data";
import { CATALOG, PRODUCT_SERIES } from "../catalog-data";
import ProductCard from "../components/ProductCard";
import Chevron from "../components/Chevron";
import RangeSlider from "../components/RangeSlider";
import ConfirmDialog from "../components/ConfirmDialog";

/**
 * Панель фильтров по умолчанию скрыта.
 *
 * Код фильтров на месте и работает. Включить его можно тремя способами:
 *   - вернуть true в константе SHOW_FILTERS (показывать везде);
 *   - добавить к адресу параметр ?filters=1 (разово, удобно для проверки);
 *   - открыть страницу серии: там фильтры нужны, чтобы сузить подборку
 *     внутри серии (раздел, серия и бренд там заданы адресом, поэтому
 *     эти группы из панели убираются).
 */
const SHOW_FILTERS = false;

const GROUPS = [
  { key: "material", label: "Материал товара", items: MATERIALS },
  { key: "weight", label: "Вес", weight: true },
  { key: "size", label: "Размер", items: SIZES },
  { key: "price", label: "Цена", price: true },
];

/** Русское склонение: 1 товар, 2 товара, 5 товаров. */
function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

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
  // /catalog/<раздел>/<серия> - серия открыта с карточки в разделе
  const { slug, series: seriesSlug } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const q = (params.get("q") || "").toLowerCase();
  const sort = params.get("sort") || "popular";
  // панель фильтров скрыта по умолчанию, но включается адресом ?filters=1
  // и всегда открыта на странице серии
  const isSeriesPage = Boolean(slug && seriesSlug);
  const filtersVisible =
    SHOW_FILTERS || params.get("filters") === "1" || isSeriesPage;

  // Несколько групп фильтров могут быть раскрыты одновременно.
  // На странице серии группа «Категория» скрыта, поэтому первой
  // открываем «Линейку».
  const [openGroups, setOpenGroups] = useState(
    slug && seriesSlug ? ["collection"] : ["cat"],
  );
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

  // Серии каждого раздела - из каталога старого сайта.
  const seriesNamesByCat = useMemo(() => {
    const acc = {};
    for (const cat of Object.values(CATALOG)) {
      const names = [];
      for (const g of cat.groups) for (const s of g.series) names.push(s.name);
      acc[cat.name] = names;
    }
    return acc;
  }, []);

  const category = CATEGORIES.find((c) => c.slug === slug);
  const catData = CATALOG[slug];
  // серия открытой страницы: её название, бренд и счётчик с сайта
  const currentSeries = (() => {
    if (!catData || !seriesSlug) return null;
    for (const g of catData.groups) {
      const found = g.series.find((x) => x.slug === seriesSlug);
      if (found) return { ...found, brand: g.name };
    }
    return null;
  })();

  // Соседние серии раздела - показываем внизу страницы серии,
  // чтобы с было видно масштаб раздела и можно было перейти дальше.
  const siblingSeries = useMemo(() => {
    if (!catData || !currentSeries) return [];
    const out = [];
    for (const g of catData.groups) {
      for (const s of g.series) {
        if (s.slug === currentSeries.slug) continue;
        out.push({ ...s, brand: g.name });
      }
    }
    return out.slice(0, 12);
  }, [catData, currentSeries]);

  // Категория берётся из адреса: ?cat=... или из раздела /catalog/<slug>.
  // Каждый следующий выбор заменяет предыдущий, а не добавляет вторую.
  const catParam = params.get("cat") || "";
  const catFromSlug = category ? category.title : "";
  useEffect(() => {
    const cats = catParam
      ? catParam.split(",").filter(Boolean)
      : catFromSlug
        ? [catFromSlug]
        : [];
    setPicked((p) => {
      if (p.cat.join("|") === cats.join("|")) return p;
      const next = { ...p, cat: cats };
      // серии приходят в согласии с новым разделом
      next.sub = p.sub.filter((sc) =>
        cats.some((c) => (seriesNamesByCat[c] || []).includes(sc)),
      );
      return next;
    });
  }, [catParam, catFromSlug]);

  // Серия из адреса (/catalog/<раздел>/<серия>) - тоже отмечается в фильтре.
  const seriesFromSlug = currentSeries ? currentSeries.name : "";
  useEffect(() => {
    if (!seriesFromSlug) return;
    setPicked((p) => {
      if (p.sub.join("|") === seriesFromSlug) return p;
      return { ...p, sub: [seriesFromSlug] };
    });
  }, [seriesFromSlug]);

  // сохраняем фильтры в адресе страницы
  useEffect(() => {
    const n = new URLSearchParams(params);
    const put = (key, value) => {
      if (value) n.set(key, value);
      else n.delete(key);
    };
    put("collection", picked.collection.join(","));
    // раздел и серия заданы путём (/catalog/<раздел>/<серия>) -
    // в параметрах адреса их не дублируем
    if (!slug) put("cat", picked.cat.join(","));
    if (!slug) put("sub", picked.sub.join(","));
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

  // Товары открытой серии - по привязке PRODUCT_SERIES (серия -> товары).
  const seriesProducts = useMemo(() => {
    if (!seriesSlug) return [];
    return PRODUCTS.filter((p) => PRODUCT_SERIES[p.id]?.series === seriesSlug);
  }, [seriesSlug]);

  // Сколько товаров в каждой линейке - показываем счётчик у фильтра.
  // На странице серии считаем по товарам этой серии, иначе счётчик
  // показывал бы товары всего каталога.
  const countInCollection = useMemo(() => {
    const acc = {};
    const scope = seriesSlug ? seriesProducts : PRODUCTS;
    scope.forEach((p) => {
      acc[p.collection] = (acc[p.collection] || 0) + 1;
    });
    return acc;
  }, [seriesSlug, seriesProducts]);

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

  // Серии для фильтра: те, что есть в каталоге (из данных старого сайта).
  const subcatsInScope = useMemo(() => {
    const cats = editPicked.cat;
    const out = new Set();
    for (const cat of Object.values(CATALOG)) {
      if (cats.length && !cats.includes(cat.name)) continue;
      for (const g of cat.groups) for (const s of g.series) out.add(s.name);
    }
    return [...out].sort();
  }, [editPicked.cat]);

  // Сколько товаров у серии - по этим данным считаем, какие бренды
  // и линейки доступны внутри выбранной серии.
  const countBySub = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      const s = PRODUCT_SERIES[p.id];
      if (!s) return;
      acc[s.seriesName] = (acc[s.seriesName] || 0) + 1;
    });
    return acc;
  }, []);

  // Бренды, у которых есть товары в выбранных сериях.
  const brandsWithSub = useMemo(() => {
    const acc = {};
    PRODUCTS.forEach((p) => {
      const s = PRODUCT_SERIES[p.id];
      if (!s) return;
      (acc[s.seriesName] = acc[s.seriesName] || new Set()).add(p.brand);
    });
    return acc;
  }, []);

  // Разделы, которым принадлежит серия (из каталога старого сайта).
  const catsBySub = useMemo(() => {
    const acc = {};
    for (const cat of Object.values(CATALOG)) {
      for (const g of cat.groups) {
        for (const s of g.series) {
          (acc[s.name] = acc[s.name] || []).push(cat.name);
        }
      }
    }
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
    // открыта серия - показываем только её товары
    let out = seriesSlug ? seriesProducts.slice() : PRODUCTS.slice();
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
      // раздел и серия связаны: меняем раздел - убираем чужие серии
      if (group === "cat") {
        const cats = next.cat.length ? next.cat : [];
        next.sub = p.sub.filter((sc) =>
          cats.some((c) => (seriesNamesByCat[c] || []).includes(sc)),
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
  // Выбор серии: это переход на страницу серии - как на старом сайте.
  // Внутри серии остаются фильтры по бренду, линейке и параметрам.
  const toggleSub = (sub) => {
    const cat = (catsBySub[sub] || [])[0];
    const catSlug = CATEGORIES.find((c) => c.title === cat)?.slug;
    // ищем серию по slug в каталоге раздела
    const catData = CATALOG[catSlug];
    let seriesSlug = "";
    if (catData) {
      for (const g of catData.groups) {
        const found = g.series.find((x) => x.name === sub);
        if (found) {
          seriesSlug = found.slug;
          break;
        }
      }
    }
    if (catSlug && seriesSlug) {
      navigate(`/catalog/${catSlug}/${seriesSlug}`);
      return;
    }
    // серии нет в каталоге - просто снимаем/ставим фильтр
    updatePicked((p) => ({
      ...p,
      sub: p.sub.includes(sub)
        ? p.sub.filter((v) => v !== sub)
        : [...p.sub, sub],
    }));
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
    // (на странице серии «Категория» скрыта - открываем «Линейку»)
    setOpenGroups(slug && seriesSlug ? ["collection"] : ["cat"]);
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
          {category && (
            <>
              <span className="breadcrumbs__sep">›</span>
              <Link
                to={`/catalog/${category.slug}`}
                className="breadcrumbs__link"
              >
                {category.title}
              </Link>
            </>
          )}
          {currentSeries && (
            <>
              <span className="breadcrumbs__sep">›</span>
              <span>{currentSeries.name}</span>
            </>
          )}
        </div>
        <h1>
          {currentSeries
            ? currentSeries.name
            : category
              ? category.title
              : "Каталог продукции"}
        </h1>
        <p>
          {currentSeries
            ? currentSeries.brand
              ? `Серия бренда ${currentSeries.brand}. ${
                  currentSeries.count > 0
                    ? `${currentSeries.count} позиций на сайте`
                    : "Поступление ожидается"
                }${
                  seriesProducts.length &&
                  seriesProducts.length < currentSeries.count
                    ? `, в прототипе показаны ${seriesProducts.length}.`
                    : "."
                }`
              : "Серия посуды и инвентаря."
            : category
              ? `${category.count} товаров в разделе. Подбор под заведение, отгрузка со склада за 1 день.`
              : "12 000 позиций: фарфор и керамика, стекло, столовые приборы, сервировка, бар, кухонный инвентарь, оборудование и химия."}
        </p>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className={`catalog${filtersVisible ? "" : " catalog--wide"}`}>
            <aside
              className={`filters${filtersOpen ? " is-open" : ""}`}
              hidden={!filtersVisible}
            >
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

              {/* Категория — первый фильтр, внутри него вложена подкатегория.
                  На странице серии раздел и серия заданы адресом, поэтому
                  группа не показывается. */}
              {!isSeriesPage && (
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
                          onChange={() => {
                            // внутри раздела выбор категории - это переход
                            // на другой раздел каталога
                            if (slug) {
                              const current = CATEGORIES.find(
                                (x) => x.slug === slug,
                              );
                              // сняли текущий раздел - возвращаемся в общий каталог
                              if (current && current.title === c) {
                                navigate("/catalog");
                                return;
                              }
                              const to = CATEGORIES.find((x) => x.title === c);
                              if (to) navigate(`/catalog/${to.slug}`);
                              return;
                            }
                            toggle("cat", c);
                          }}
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
              )}

              {/* Бренд — на странице серии бренд задан самой серией,
                  поэтому группу не показываем */}
              {!isSeriesPage && (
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
              )}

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
                    // на странице серии линейка без товаров серии недоступна
                    const inSeries =
                      !seriesSlug || (countInCollection[c.id] || 0) > 0;
                    const enabled = allowed && inSeries;
                    return (
                      <label
                        key={c.id}
                        className={enabled ? "" : "is-disabled"}
                        title={
                          enabled
                            ? ""
                            : !inSeries
                              ? "В этой серии нет товаров этой линейки"
                              : "В этой линейке нет выбранного бренда"
                        }
                      >
                        <input
                          type="checkbox"
                          disabled={!enabled}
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
                  {filtersVisible && (
                    <button
                      className="select filters-toggle"
                      onClick={toggleFilters}
                    >
                      Фильтры ▾
                    </button>
                  )}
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

              {/* Хлебные крошки: выбранные линейки и категории.
                  Раздел на странице серии задан адресом - чип не нужен. */}
              {(selectedCollections.length > 0 ||
                (!isSeriesPage && picked.cat.length > 0)) && (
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
                  {!isSeriesPage &&
                    picked.cat.map((c) => (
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

              {/* Другие серии раздела - подсказка, куда идти дальше */}
              {currentSeries && siblingSeries.length > 0 && (
                <div className="seriess">
                  <h2 className="seriess__title">
                    Другие серии раздела
                    {category ? ` «${category.title}»` : ""}
                  </h2>
                  <div className="seriess__grid">
                    {siblingSeries.map((s) => (
                      <Link
                        key={`${s.brand}|${s.slug}`}
                        to={`/catalog/${slug}/${s.slug}`}
                        className="seriescard"
                      >
                        <span className="seriescard__media">
                          {s.img ? (
                            <img
                              src={s.img}
                              alt=""
                              loading="lazy"
                              onError={(e) => {
                                // если фото не загрузилось - карточка остаётся чистой
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <span
                              className="seriescard__noimg"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="seriescard__body">
                          <span className="seriescard__name">{s.name}</span>
                          <span className="seriescard__count">
                            {s.count > 0
                              ? `${s.count} ${plural(s.count, "товар", "товара", "товаров")}`
                              : "скоро"}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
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
