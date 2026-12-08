export const CATEGORIES = [
  {
    slug: "farfor-i-keramicheskaya-posuda",
    title: "Фарфоровая и керамическая посуда",
    img: "/img/cat-1.jpg",
    shape: "wide",
    count: 1840,
  },
  {
    slug: "barnoe-i-restorannoe-steklo",
    title: "Посуда из стекла",
    img: "/img/cat-2.jpg",
    shape: "tall",
    count: 1240,
  },
  {
    slug: "predmety-servirovki",
    title: "Сервировка и посуда для подачи",
    img: "/img/cat-3.jpg",
    shape: "round",
    count: 860,
  },
  {
    slug: "kuhonnyj-inventar",
    title: "Кухонный инвентарь",
    img: "/img/cat-4.jpg",
    shape: "tall2",
    count: 2130,
  },
  {
    slug: "barnyj-inventar",
    title: "Барный инвентарь",
    img: "/img/cat-5.jpg",
    shape: "tall2",
    count: 940,
  },
  {
    slug: "stolovye-pribory",
    title: "Столовые приборы",
    img: "/img/cat-6.jpg",
    shape: "wide",
    count: 2260,
  },
];

export const SUBCATEGORIES = [
  "Столовые приборы",
  "Фарфор и керамическая посуда",
  "Барное и ресторанное стекло",
  "Предметы сервировки",
  "Барный инвентарь",
  "Кухонный инвентарь",
  "Оборудование для кейтеринга",
  "Электромеханическое оборудование",
  "Технологическое оборудование",
  "Профессиональная химия",
  "Оборудование для фаст-фуда",
];

/** Линейки (коллекции) - первый уровень навигации каталога. */
export const COLLECTIONS = [
  {
    id: "bone-white",
    title: "Bone White",
    brand: "RAK",
    img: "/img/cat-1.jpg",
    items: 214,
    note: "Классический белый фарфор для HoReCa",
  },
  {
    id: "ancient-black",
    title: "Ancient Black",
    brand: "Fared",
    img: "/img/cat-2.jpg",
    items: 96,
    note: "Тёмная керамика в тренде восточной кухни",
  },
  {
    id: "enigma",
    title: "Enigma",
    brand: "Churchill",
    img: "/img/cat-3.jpg",
    items: 148,
    note: "Элегантная мистика: деколь и золото",
  },
  {
    id: "bamboo",
    title: "Bamboo",
    brand: "Seltmann Weiden",
    img: "/img/cat-4.jpg",
    items: 132,
    note: "Натуральная фактура бамбука",
  },
  {
    id: "serenity",
    title: "Serenity",
    brand: "Falk",
    img: "/img/cat-5.jpg",
    items: 78,
    note: "Лаконичные формы для бара",
  },
  {
    id: "prestige",
    title: "Prestige",
    brand: "Villeroy & Boch",
    img: "/img/cat-6.jpg",
    items: 164,
    note: "Немецкий фарфор премиум-класса",
  },
];

export const BRANDS = [
  "RAK",
  "Fared",
  "Churchill",
  "Seltmann Weiden",
  "Falk",
  "Villeroy & Boch",
  "Payoni",
  "Pintinox",
  "Porland",
  "Luigi Bormioli",
  "Riedel",
  "Royalé",
  "Pordansa",
  "Prince Castle",
  "Luzerne",
  "Rosenthal",
  "Steelite",
  "Bormioli Rocco",
];

/** Товары: collection (линейка) + brand + category. */
export const PRODUCTS = [
  {
    id: 1,
    name: "Ложка десертная Стайл 18/10 3 мм 18,2 см. Abert /12/",
    price: 438.3,
    img: "/img/9vwi5dh3zameeeool0fs3cj1s0vb2c4v.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 142,
  },
  {
    id: 2,
    name: "Лопата для пиццы перфорир. d=33 см. l=120 см. алюм. Azzurra Gimetal /1/",
    oldPrice: 27235.68,
    price: 23683.2,
    img: "/img/j7m0ouc0xxnhmzeq1npo7rjeg510uqqv.jpeg",
    brand: "Gimetal",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 24,
  },
  {
    id: 3,
    name: "Тарелка фарфоровая RAK Bone White 27 см",
    price: 1240,
    img: "/img/cat-1.jpg",
    brand: "RAK",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 310,
  },
  {
    id: 4,
    name: "Бокал винный Riedel Verre de Vin 620 мл",
    price: 1890,
    img: "/img/cat-2.jpg",
    brand: "Riedel",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 76,
  },
  {
    id: 5,
    name: "Кастрюля нерж. 3 л с крышкой 20 см",
    oldPrice: 5184.0,
    price: 4320,
    img: "/img/cat-4.jpg",
    brand: "Falk",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 18,
  },
  {
    id: 6,
    name: "Поднос сервировочный 43×32 см, деколь",
    price: 2180,
    img: "/img/cat-3.jpg",
    brand: "Pordansa",
    cat: "Предметы сервировки",
    collection: "enigma",
    stock: 41,
  },
  {
    id: 7,
    name: "Стакан для коктейля лофт 350 мл, 6 шт",
    price: 1640,
    img: "/img/cat-5.jpg",
    brand: "Luzerne",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 57,
  },
  {
    id: 8,
    name: "Набор столовых приборов P chopstick 5 предметов",
    oldPrice: 3337.6,
    price: 2980,
    img: "/img/cat-6.jpg",
    brand: "Pintinox",
    cat: "Столовые приборы",
    collection: "bone-white",
    stock: 33,
  },
  {
    id: 9,
    name: "Чайник заварочный Falk Alegra 1 л, чёрный",
    price: 6420,
    img: "/img/cat-1.jpg",
    brand: "Falk",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 12,
  },
  {
    id: 10,
    name: "Тарелка салатная RAK Pearl 24 см",
    price: 980,
    img: "/img/cat-6.jpg",
    brand: "RAK",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 205,
  },
  {
    id: 11,
    name: "Чашка кофейная Fared Ancient Black 220 мл, 6 шт",
    oldPrice: 3174.4,
    price: 2480,
    img: "/img/cat-2.jpg",
    brand: "Fared",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 64,
  },
  {
    id: 12,
    name: "Тарелка плоская Fared Ravenna 27 см",
    price: 1120,
    img: "/img/cat-3.jpg",
    brand: "Fared",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 128,
  },
  {
    id: 13,
    name: "Набор бокалов для вина Churchill Enigma 750 мл, 6 шт",
    price: 8940,
    img: "/img/cat-5.jpg",
    brand: "Churchill",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 22,
  },
  {
    id: 14,
    name: "Ваза для цветов Churchill Enigma 18 см",
    oldPrice: 3846.8,
    price: 3260,
    img: "/img/cat-3.jpg",
    brand: "Churchill",
    cat: "Предметы сервировки",
    collection: "enigma",
    stock: 37,
  },
  {
    id: 15,
    name: "Тарелка пасте Seltmann Weiden Bamboo 27 см",
    price: 1360,
    img: "/img/cat-4.jpg",
    brand: "Seltmann Weiden",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 96,
  },
  {
    id: 16,
    name: "Ложка суповая Seltmann Weiden Bamboo",
    price: 690,
    img: "/img/cat-6.jpg",
    brand: "Seltmann Weiden",
    cat: "Столовые приборы",
    collection: "bamboo",
    stock: 240,
  },
  {
    id: 17,
    name: "Стакан для вина Falk Serenity 350 мл, 6 шт",
    oldPrice: 3726.0,
    price: 2760,
    img: "/img/cat-5.jpg",
    brand: "Falk",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 54,
  },
  {
    id: 18,
    name: "Коктейльный стакан дуйный 220 мл, 6 шт",
    price: 1560,
    img: "/img/cat-2.jpg",
    brand: "Luigi Bormioli",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 88,
  },
  {
    id: 19,
    name: "Комплект посуды Villeroy & Boch Prestige на 12 персон",
    price: 42800,
    img: "/img/cat-1.jpg",
    brand: "Villeroy & Boch",
    cat: "Фарфор и керамическая посуда",
    collection: "prestige",
    stock: 6,
  },
  {
    id: 20,
    name: "Сервировочная тарелка Villeroy & Boch Prestige 31 см",
    oldPrice: 2354.0,
    price: 2140,
    img: "/img/cat-6.jpg",
    brand: "Villeroy & Boch",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 44,
  },
  {
    id: 21,
    name: "Нож поварской 20 см, нержавеющая сталь",
    price: 1980,
    img: "/img/cat-4.jpg",
    brand: "Pintinox",
    cat: "Кухонный инвентарь",
    collection: "bamboo",
    stock: 71,
  },
  {
    id: 22,
    name: "Разделочная доска 45×30 см, бамбук",
    price: 3480,
    img: "/img/cat-4.jpg",
    brand: "Pintinox",
    cat: "Кухонный инвентарь",
    collection: "bamboo",
    stock: 39,
  },
  {
    id: 23,
    name: "Бокал для шампанского 200 мл, 6 шт",
    oldPrice: 2925.0,
    price: 2340,
    img: "/img/cat-2.jpg",
    brand: "Royalé",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 62,
  },
  {
    id: 24,
    name: "Подставка под нож деревянная",
    price: 1120,
    img: "/img/cat-6.jpg",
    brand: "Pintinox",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 83,
  },
  {
    id: 25,
    name: "Чашка кофейная RAK Espresso 80 мл, 6 шт",
    price: 1740,
    img: "/img/cat-1.jpg",
    brand: "RAK",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 142,
  },
  {
    id: 26,
    name: "Тарелка десертная RAK Bone White 21 см",
    oldPrice: 980.4,
    price: 860,
    img: "/img/cat-6.jpg",
    brand: "RAK",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 168,
  },
  {
    id: 27,
    name: "Чайник чайный Falk Bone 900 мл",
    price: 5240,
    img: "/img/cat-5.jpg",
    brand: "Falk",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 26,
  },
  {
    id: 28,
    name: "Поднос круглый RAK 32 см, деколь",
    price: 1480,
    img: "/img/cat-3.jpg",
    brand: "RAK",
    cat: "Предметы сервировки",
    collection: "bone-white",
    stock: 88,
  },
  {
    id: 29,
    name: "Вилка десертная Abert 18/10, 12 шт",
    oldPrice: 727.12,
    price: 596,
    img: "/img/9vwi5dh3zameeeool0fs3cj1s0vb2c4v.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "bone-white",
    stock: 210,
  },
  {
    id: 30,
    name: "Ложка кофейная Pintinox Milan, 6 шт",
    price: 2280,
    img: "/img/cat-6.jpg",
    brand: "Pintinox",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 58,
  },
  {
    id: 31,
    name: "Вилка столовая Pintinox Milano, 6 шт",
    price: 2420,
    img: "/img/cat-6.jpg",
    brand: "Pintinox",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 64,
  },
  {
    id: 32,
    name: "Нож для стейка Abert 25 см, дерево",
    oldPrice: 2392.0,
    price: 1840,
    img: "/img/j7m0ouc0xxnhmzeq1npo7rjeg510uqqv.jpeg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 51,
  },
  {
    id: 33,
    name: "Салатница Villeroy & Boch Prestige 22 см",
    price: 3980,
    img: "/img/cat-1.jpg",
    brand: "Villeroy & Boch",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 19,
  },
  {
    id: 34,
    name: "Соусница Villeroy & Boch Prestige 16 см",
    price: 2160,
    img: "/img/cat-3.jpg",
    brand: "Villeroy & Boch",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 47,
  },
  {
    id: 35,
    name: "Чашка чайная Fared Ancient Black 220 мл",
    oldPrice: 916.4,
    price: 790,
    img: "/img/cat-2.jpg",
    brand: "Fared",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 186,
  },
  {
    id: 36,
    name: "Тарелка глубокая Fared Ravenna 25 см",
    price: 1080,
    img: "/img/cat-2.jpg",
    brand: "Fared",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 97,
  },
  {
    id: 37,
    name: "Кастрюля алюминиевая 5 л, проф. 6 мм",
    price: 7280,
    img: "/img/cat-4.jpg",
    brand: "Gimetal",
    cat: "Кухонный инвентарь",
    collection: "ancient-black",
    stock: 14,
  },
  {
    id: 38,
    name: "Капсула для кофе Churchill Ambiance 250 мл",
    oldPrice: 1433.6,
    price: 1280,
    img: "/img/cat-3.jpg",
    brand: "Churchill",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 112,
  },
  {
    id: 39,
    name: "Пиала для коктейля Churchill Enigma 180 мл, 6 шт",
    price: 1860,
    img: "/img/cat-5.jpg",
    brand: "Churchill",
    cat: "Барный инвентарь",
    collection: "enigma",
    stock: 73,
  },
  {
    id: 40,
    name: "Тарелка для пасты Seltmann Weiden Bamboo 28 см",
    price: 1240,
    img: "/img/cat-4.jpg",
    brand: "Seltmann Weiden",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 134,
  },
  {
    id: 41,
    name: "Миска салатная Seltmann Weiden Bamboo 20 см",
    oldPrice: 1128.0,
    price: 940,
    img: "/img/cat-4.jpg",
    brand: "Seltmann Weiden",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 152,
  },
  {
    id: 42,
    name: "Стакан для аперитива Falk Serenity 250 мл, 6 шт",
    price: 2180,
    img: "/img/cat-5.jpg",
    brand: "Falk",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 68,
  },
  {
    id: 43,
    name: "Шейкер барный нерж. 700 мл, 6 шт",
    price: 3240,
    img: "/img/cat-5.jpg",
    brand: "Falk",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 45,
  },
  {
    id: 44,
    name: "Сковорода нерж. 24 см с антипригарным покрытием",
    oldPrice: 5896.8,
    price: 4680,
    img: "/img/cat-4.jpg",
    brand: "Falk",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 27,
  },
  {
    id: 45,
    name: "Фужер для шампанского Royalé 250 мл, 6 шт",
    price: 2680,
    img: "/img/cat-2.jpg",
    brand: "Royalé",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 59,
  },
];

/**
 * Подкатегории (серии) внутри каждой категории: Milano, Infinito Black,
 * For Seafood и так далее. Пока условные - уточним по прайсам поставщиков.
 */
export const SUBCATS_BY_CAT = {
  "Столовые приборы": [
    "Milano",
    "Infinito Black",
    "For Seafood",
    "Hive Black Matt",
    "Dinner",
    "Settecento Black",
    "Palace vintage stone washed",
    "Специальные приборы",
  ],
  "Фарфор и керамическая посуда": [
    "Milano",
    "Milanezza",
    "Puro",
    "Classico",
    "Ombra",
    "Rialto",
    "Sestriere",
    "Blacky",
    "Vergine",
    "Adagio",
    "Novecento",
    "Poesia",
    "Rocca",
    "Tradizionale",
  ],
  "Барное и ресторанное стекло": [
    "Vienna",
    "Timeless",
    "Lyre",
    "Tokyo",
    "Samba",
    "Bellini",
    "Noir",
  ],
  "Предметы сервировки": [
    "Gourmet",
    "Allure",
    "Classic",
    "Minimal",
    "Silk",
    "Chef",
    "Prestige",
  ],
  "Барный инвентарь": [
    "Mixology",
    "Manhattan",
    "Bar Tools",
    "Shaker",
  ],
  "Кухонный инвентарь": [
    "Profi",
    "Chef Line",
    "Steel",
    "Gastro",
    "Stockpot",
    "Knife",
  ],
};

/** Материал товара. */
export const MATERIALS = [
  "Нержавеющая сталь",
  "Фарфор",
  "Керамика",
  "Стекло",
  "Дерево",
  "Пластик",
];

/** Границы веса для ползунка фильтра (кг). */
export const WEIGHT_MIN = 0;
export const WEIGHT_MAX = 10;

/** Весовые диапазоны по категориям (условные значения). */
const WEIGHT_RANGES = {
  "Столовые приборы": [0.05, 0.45],
  "Предметы сервировки": [0.2, 2.5],
  "Барное и ресторанное стекло": [0.25, 1.8],
  "Фарфор и керамическая посуда": [0.3, 4],
  "Барный инвентарь": [0.6, 6],
  "Кухонный инвентарь": [1.5, 10],
};

/** Размер товара (условные значения). */
export const SIZES = ["маленький", "средний", "большой"];

/**
 * Подкатегории закреплены за брендами: одна и та же серия бывает
 * у нескольких производителей. Связь жёсткая - подкатегорию нельзя
 * выбрать, если её нет у выбранного бренда.
 */
export const BRAND_SUBCATS = {};

// бренды каждой категории получают свой набор подкатегорий
Object.entries(SUBCATS_BY_CAT).forEach(([cat, subs]) => {
  const brands = [...new Set(PRODUCTS.filter((p) => p.cat === cat).map((p) => p.brand))];
  brands.forEach((brand, i) => {
    // каждому бренду - своя подкатегория, при нехватке - делят одну
    const per = Math.ceil(subs.length / brands.length);
    const own = [];
    for (let k = 0; k < per; k++) {
      const idx = (i * per + k) % subs.length;
      if (!own.includes(subs[idx])) own.push(subs[idx]);
    }
    BRAND_SUBCATS[brand] = own;
  });
});

// условные характеристики: подкатегория, материал, вес и размер
PRODUCTS.forEach((p) => {
  const own = BRAND_SUBCATS[p.brand] || [];
  if (own.length) p.sub = own[p.id % own.length];

  switch (p.cat) {
    case "Столовые приборы":
      p.material = "Нержавеющая сталь";
      p.size = "маленький";
      break;
    case "Предметы сервировки":
      p.material = p.id % 2 ? "Керамика" : "Стекло";
      p.size = "маленький";
      break;
    case "Барное и ресторанное стекло":
      p.material = "Стекло";
      p.size = "средний";
      break;
    case "Фарфор и керамическая посуда":
      p.material = p.id % 2 ? "Фарфор" : "Керамика";
      p.size = "средний";
      break;
    case "Барный инвентарь":
      p.material = p.id % 2 ? "Дерево" : "Нержавеющая сталь";
      p.size = "большой";
      break;
    case "Кухонный инвентарь":
      p.material = p.id % 3 === 0 ? "Пластик" : "Нержавеющая сталь";
      p.size = "большой";
      break;
    default:
      break;
  }

  // вес в килограммах - по диапазону категории, с небольшим разбросом
  const [lo, hi] = WEIGHT_RANGES[p.cat] || [0.1, 10];
  const spread = ((p.id * 37) % 100) / 100;
  p.weightKg = Number((lo + (hi - lo) * spread).toFixed(2));
  p.weight = `${p.weightKg.toFixed(2).replace(".", ",")} кг`;

  // часть товаров уходит «под заказ» - чтобы фильтр «В наличии» был рабочим
  if (p.id % 7 === 3) p.stock = 0;
});

export const BRAND_TILES = [
  { file: "686b40abf4475bf6bad4dbb0_logo_brand-40.jpg", name: "Cambro" },
  { file: "686b40abe37cb6196aeafe39_logo_brand-4.jpg", name: "Icel" },
  { file: "686b40ab4bd3b3f0cbf1805f_logo_brand-39.jpg", name: "Inoxmacel" },
  { file: "686b40ab4bd3b3f0cbf1805b_logo_brand-42.jpg", name: "San Jamar" },
  { file: "686b40abb668ce59a9e7eb84_logo_brand-3.jpg", name: "Gimetal" },
  { file: "686b40ab29e6dd98c5282d1e_logo_brand-1.jpg", name: "de Buyer" },
];

export const PROJECTS = [
  {
    date: "29/07/2025",
    title: "Мы на фестивале Дача 2025",
    img: "/img/IMG_8907-scaled.jpg",
    cta: "Погрузиться",
  },
  {
    date: "27/07/2025",
    title: "Тост за стиль - новая коллекция сервировки",
    img: "/img/p1.jpg",
    cta: "Подробнее",
  },
  {
    date: "29/07/2025",
    title: "Тост за лёгкость",
    img: "/img/cat-2.jpg",
    cta: "По-любопытствовать",
  },
];

export const NEWS = [
  { title: "Enigma - элегантная мистика", img: "/img/cat-1.jpg" },
  { title: "Новость 2", img: "/img/cat-3.jpg" },
  { title: "Новость 1", img: "/img/cat-6.jpg" },
];

export const REVIEWS = [
  {
    author: "Илья Лакезин",
    date: "19 февраля",
    rating: 5,
    text: "Мы остались очень довольны покупкой посуды для нашего ресторана! Качество изделий превосходное, дизайн стильный и современный - идеально вписался в интерьер заведения. Особенную благодарность выражаем менеджеру Екатерине.",
  },
  {
    author: "Kate Shu",
    date: "10 сентября 2025",
    rating: 5,
    text: "Екатерина и Валерия, люблю вас безмерно! За профессионализм, за отзывчивость, за скорость реакции! Любой запрос обрабатывается тут же, вне зависимости от командировок, дня недели и времени суток.",
  },
];

export const FAQ = [
  {
    q: "Есть ли минимальный заказ?",
    a: "Нет. Мы работаем и с небольшими заказами, и с сетями. Для сетей и оптовых клиентов действуют отдельные условия: отсрочка платежа до 30 дней, персональные цены и закреплённый менеджер.",
  },
  {
    q: "Какие сроки поставки?",
    a: "Со склада в Новосибирске отгружаем в течение 1 рабочего дня. Доставка по России - от 2 до 7 дней в зависимости от города и транспортной компании. Оборудование и посуду под завоз - от 4 недель.",
  },
  {
    q: "Работаете ли вы с юридическими лицами и ИП?",
    a: "Да. Работаем с ИП, ООО и производственными компаниями. Предоставляем полный пакет документов: УПД, счёт, сертификаты соответствия и гарантийные талоны. Реквизиты: ООО «Рестика», ОГРН 1235400016048, ИНН 5406830964, КПП 540601001.",
  },
  {
    q: "Можно ли посмотреть посуду вживую?",
    a: "Да, в нашем офисе в Новосибирске выставлены образцы посуды и оборудования - стенды с фарфором, стеклом, приборами и барным инвентарём. Приезжайте по адресу ул. Некрасова, 39, в рабочее время.",
  },
  {
    q: "Как оформить возврат и гарантию?",
    a: "Гарантия на посуду - 12 месяцев, на оборудование - до 24 месяцев в соответствии с условиями производителя. Возврат оформляем в течение 14 дней, если товар не был в эксплуатации и сохранил упаковку.",
  },
  {
    q: "Делаете ли вы поставки в другие города?",
    a: "Да, работаем по всей России. Крупные отправки в другие регионы отправляем транспортными компаниями или сборным грузом, при необходимости организуем доставку до склада клиента.",
  },
];

export const STRENGTHS = [
  {
    n: "01",
    title: "Экспертность и внимание к деталям",
    text: "Подберём посуду, инвентарь и оборудование под формат заведения, поток гостей и концепцию - а не по остатку на складе.",
    icon: "brain",
  },
  {
    n: "02",
    title: "Исключительный ассортимент",
    text: "12 000 SKU на складе и под заказ: фарфор, стекло, посуда для паназиатской кухни, сервировка, бар, кухня, кейтеринг, профхимия и оборудование.",
    icon: "grid",
  },
  {
    n: "03",
    title: "Сроки, логистика и монтаж",
    text: "Отгрузка со склада в Новосибирске за 1 день, доставка по России, настройка и подключение оборудования на объекте.",
    icon: "truck",
  },
  {
    n: "04",
    title: "Поддержка на всех этапах",
    text: "Один менеджер от прайса до открытия: документы, отсрочка, гарантия, замена, сервис и обучение персонала.",
    icon: "shield",
  },
];

export const CREDENTIALS = [
  { value: "3 года", label: "на рынке HoReCa" },
  { value: "12 000", label: "позиций на складе" },
  { value: "40+", label: "официальных брендов" },
  { value: "1 500+", label: "заведений-клиентов" },
];
