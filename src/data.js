/**
 * Разделы каталога - те же, что на старой версии сайта
 * (restikapro.ru/product-category/...).
 *
 * Названия и счётчики реальные, структура брендов и серий лежит в
 * src/catalog-data.js (генерируется скриптом scripts/build-catalog.mjs).
 */
export const CATEGORIES = [
  {
    slug: "stolovye-pribory",
    title: "Столовые приборы",
    img: "/img/cat-6.jpg",
    shape: "wide",
    count: 403,
  },
  {
    slug: "farfor-i-keramicheskaya-posuda",
    title: "Фарфор и керамическая посуда",
    img: "/img/cat-1.jpg",
    shape: "wide",
    count: 4898,
  },
  {
    slug: "barnoe-i-restorannoe-steklo",
    title: "Барное и ресторанное стекло",
    img: "/img/cat-2.jpg",
    shape: "tall",
    count: 1248,
  },
  {
    slug: "predmety-servirovki",
    title: "Предметы сервировки",
    img: "/img/cat-3.jpg",
    shape: "round",
    count: 1933,
  },
  {
    slug: "barnyj-inventar",
    title: "Барный инвентарь",
    img: "/img/cat-5.jpg",
    shape: "tall2",
    count: 327,
  },
  {
    slug: "kuhonnyj-inventar",
    title: "Кухонный инвентарь",
    img: "/img/cat-4.jpg",
    shape: "tall2",
    count: 3052,
  },
  {
    slug: "oborudovanie-dlya-kejteringa",
    title: "Оборудование для кейтеринга",
    img: "/img/cat-6.jpg",
    shape: "wide",
    count: 170,
  },
  {
    slug: "elektromehanicheskoe-oborudovanie",
    title: "Электромеханическое оборудование",
    img: "/img/cat-4.jpg",
    shape: "tall2",
    count: 109,
  },
  {
    slug: "tehnologicheskoe-oborudovanie",
    title: "Технологическое оборудование",
    img: "/img/cat-5.jpg",
    shape: "tall2",
    count: 572,
  },
  {
    slug: "professionalnaya-himiya",
    title: "Профессиональная химия",
    img: "/img/cat-1.jpg",
    shape: "round",
    count: 125,
  },
  {
    slug: "oborudovanie-dlya-fast-fuda",
    title: "Оборудование для фаст-фуда",
    img: "/img/cat-2.jpg",
    shape: "tall",
    count: 10,
  },
];

/** Названия разделов - для выпадающих списков и фильтра. */
export const SUBCATEGORIES = CATEGORIES.map((c) => c.title);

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
    sku: "73697",
    name: "Ложка десертная Стайл 18/10 3 мм 18,2 см. Abert /12/",
    price: 438,
    img: "/img/products/73697.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 142,
  },
  {
    id: 2,
    sku: "508614",
    name: "Сковорода 34см антипригарное покрытие, ТРС индукция, Катунь",
    oldPrice: 5170,
    price: 4498,
    img: "/img/products/508614.jpg",
    brand: "Катунь",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 24,
  },
  {
    id: 3,
    sku: "XSY4485",
    name: "Тарелка круглая 21*2.7 см, Ancient white",
    price: 1295,
    img: "/img/products/XSY4485.jpg",
    brand: "Amma Blanc",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 0,
  },
  {
    id: 4,
    sku: "120322",
    name: "Бокал для вина 350мл Виола, Crystalex [6]",
    price: 450,
    img: "/img/products/120322.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 76,
  },
  {
    id: 5,
    sku: "77602",
    name: "Противень 600*400 мм. h=1 см. алюмин. с антиприг. покр. Tellier /1/",
    oldPrice: 6230,
    price: 5194,
    img: "/img/products/77602.jpg",
    brand: "Tellier",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 18,
  },
  {
    id: 6,
    sku: "402317",
    name: "Мельница для перца 16,5см, Pantelleria, Bisetti",
    price: 1307,
    img: "/img/products/402317.jpg",
    brand: "Bisetti",
    cat: "Предметы сервировки",
    collection: "enigma",
    stock: 41,
  },
  {
    id: 7,
    sku: "68483",
    name: "Ложка барменская 30 см. нерж. MGsteel /1/288/",
    price: 162,
    img: "/img/products/68483.jpg",
    brand: "MGsteel",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 57,
  },
  {
    id: 8,
    sku: "73407",
    name: "Ложка кофейная Валенсия 18/0 1,8 мм 11 см. Abert /12/",
    oldPrice: 110,
    price: 98,
    img: "/img/products/73407.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "bone-white",
    stock: 33,
  },
  {
    id: 9,
    sku: "331249",
    name: "Teal Тарелка глубокая 22см 1200мл Roots [6]",
    price: 1724,
    img: "/img/products/331249.jpg",
    brand: "Roots",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 12,
  },
  {
    id: 10,
    sku: "331180",
    name: "Hazel Чашка 80мл Roots [12]",
    price: 344,
    img: "/img/products/331180.jpg",
    brand: "Roots",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 0,
  },
  {
    id: 11,
    sku: "77896",
    name: "Тарелка d=300 мм. Хорнфэлс Bonna /1/12/1728/",
    oldPrice: 2100,
    price: 1642,
    img: "/img/products/77896.jpg",
    brand: "Bonna",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 64,
  },
  {
    id: 12,
    sku: "330851",
    name: "Rastro Тарелка 17см ID Fine [12]",
    price: 436,
    img: "/img/products/330851.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 128,
  },
  {
    id: 13,
    sku: "120381",
    name: "Бокал для вина 400мл Ума, Crystalex [6]",
    price: 397,
    img: "/img/products/120381.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 22,
  },
  {
    id: 14,
    sku: "402426",
    name: "Мельница для перца 19см, светлое дерево, Sorrento, Bisetti",
    oldPrice: 2550,
    price: 2161,
    img: "/img/products/402426.jpg",
    brand: "Bisetti",
    cat: "Предметы сервировки",
    collection: "enigma",
    stock: 37,
  },
  {
    id: 15,
    sku: "330910",
    name: "Reckless Кружка 300мл ID Fine [6]",
    price: 812,
    img: "/img/products/330910.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 96,
  },
  {
    id: 16,
    sku: "70363",
    name: "Ложка чайная Ит 18/10 1,8 мм 14,3 см. Pinti /12/",
    price: 141,
    img: "/img/products/70363.jpg",
    brand: "Pintinox",
    cat: "Столовые приборы",
    collection: "bamboo",
    stock: 240,
  },
  {
    id: 17,
    sku: "120404",
    name: "Бокал для шампанского 205мл Бэлла, Crystalex [2]",
    oldPrice: 630,
    price: 467,
    img: "/img/products/120404.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 0,
  },
  {
    id: 18,
    sku: "70458",
    name: "Гейзер нерж. 9,6 см. с откидной крышкой MGsteel /1/50/500/ АКЦИЯ",
    price: 100,
    img: "/img/products/70458.jpg",
    brand: "MGsteel",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 88,
  },
  {
    id: 19,
    sku: "330940",
    name: "Reflection Blue Чашка чайная 230мл ID Fine [12]",
    price: 576,
    img: "/img/products/330940.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "prestige",
    stock: 6,
  },
  {
    id: 20,
    sku: "402446",
    name: "Мельница для соли/перца 11,5см, акрил, SpiceCo, Bisetti",
    oldPrice: 1120,
    price: 1019,
    img: "/img/products/402446.jpg",
    brand: "Bisetti",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 44,
  },
  {
    id: 21,
    sku: "69064",
    name: "Лопатка дерев. 26 см. прямая раб. часть 8*4,5 см. бук FM /1/20/",
    price: 39,
    img: "/img/products/69064.jpg",
    brand: "Fackelmann",
    cat: "Кухонный инвентарь",
    collection: "bamboo",
    stock: 71,
  },
  {
    id: 22,
    sku: "27792",
    name: "Сито d=170 мм. нерж. размер ячейки 1*0,5 мм. /1/24/",
    price: 41,
    img: "/img/products/27792.jpg",
    brand: "Нерж",
    cat: "Кухонный инвентарь",
    collection: "bamboo",
    stock: 39,
  },
  {
    id: 23,
    sku: "120416",
    name: "Графин 1500мл Виола, Crystalex [1]",
    oldPrice: 1550,
    price: 1243,
    img: "/img/products/120416.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 62,
  },
  {
    id: 24,
    sku: "405037",
    name: "Блюдо овальное 31*23см, Narin",
    price: 2971,
    img: "/img/products/405037.jpg",
    brand: "Narin",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 0,
  },
  {
    id: 25,
    sku: "331771",
    name: "Saga Dark Чашка кофейная 80мл ID Fine [12]",
    price: 598,
    img: "/img/products/331771.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 142,
  },
  {
    id: 26,
    sku: "330968",
    name: "Siempre Тарелка 23см ID Fine [12]",
    oldPrice: 740,
    price: 646,
    img: "/img/products/330968.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 168,
  },
  {
    id: 27,
    sku: "331006",
    name: "Stroke Салатник 16см 420мл ID Fine [12]",
    price: 529,
    img: "/img/products/331006.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bone-white",
    stock: 26,
  },
  {
    id: 28,
    sku: "405616",
    name: "Ведро для льда 12см, H11см, Narin",
    price: 2752,
    img: "/img/products/405616.jpg",
    brand: "Narin",
    cat: "Предметы сервировки",
    collection: "bone-white",
    stock: 88,
  },
  {
    id: 29,
    sku: "35688",
    name: "Ложка чайная Стреза 18/0 2 мм 14,2 см. Pinti /12/",
    oldPrice: 180,
    price: 148,
    img: "/img/products/35688.jpg",
    brand: "Pintinox",
    cat: "Столовые приборы",
    collection: "bone-white",
    stock: 210,
  },
  {
    id: 30,
    sku: "73406",
    name: "Ложка чайная Валенсия 18/0 1,8 мм 13,8 см. Abert /12/",
    price: 102,
    img: "/img/products/73406.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 58,
  },
  {
    id: 31,
    sku: "43513",
    name: "Вилка для рыбы Сильвиа 18/10 2,5 мм 18,2 см. Abert /1/12/",
    price: 182,
    img: "/img/products/43513.jpg",
    brand: "Abert",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 0,
  },
  {
    id: 32,
    sku: "71713",
    name: "Нож для стейка 110/240 мм. 18/0 3 мм. ручка оливковое дерево Icel /1/6/",
    oldPrice: 6140,
    price: 4725,
    img: "/img/products/71713.jpg",
    brand: "Icel",
    cat: "Столовые приборы",
    collection: "prestige",
    stock: 51,
  },
  {
    id: 33,
    sku: "405172",
    name: "Корзина для хлеба 15,5*21,5*6см, Narin",
    price: 6138,
    img: "/img/products/405172.jpg",
    brand: "Narin",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 19,
  },
  {
    id: 34,
    sku: "405623",
    name: "Емкость для закусок 8,5см, Narin",
    price: 3292,
    img: "/img/products/405623.jpg",
    brand: "Narin",
    cat: "Предметы сервировки",
    collection: "prestige",
    stock: 47,
  },
  {
    id: 35,
    sku: "331005",
    name: "Stroke Тарелка 30см ID Fine [6]",
    oldPrice: 1280,
    price: 1102,
    img: "/img/products/331005.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 186,
  },
  {
    id: 36,
    sku: "331041",
    name: "Surf Чашка чайная 230мл ID Fine [12]",
    price: 576,
    img: "/img/products/331041.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "ancient-black",
    stock: 97,
  },
  {
    id: 37,
    sku: "46872",
    name: "Форма кондитерская «Треугольник» 14*16 см. h=5 см. нерж. MGsteel /1/96/",
    price: 73,
    img: "/img/products/46872.jpg",
    brand: "MGsteel",
    cat: "Кухонный инвентарь",
    collection: "ancient-black",
    stock: 14,
  },
  {
    id: 38,
    sku: "120363",
    name: "Олд Фэшн 400мл Сандра, Crystalex [6]",
    oldPrice: 390,
    price: 348,
    img: "/img/products/120363.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "enigma",
    stock: 0,
  },
  {
    id: 39,
    sku: "38761",
    name: "Джиггер 30/60 мл. d=42/43 мм. h=100 мм. нерж. MGsteel /1/200/",
    price: 219,
    img: "/img/products/38761.jpg",
    brand: "MGsteel",
    cat: "Барный инвентарь",
    collection: "enigma",
    stock: 73,
  },
  {
    id: 40,
    sku: "331062",
    name: "Tornio Тарелка глубокая 28см 560мл ID Fine [6]",
    price: 1100,
    img: "/img/products/331062.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 134,
  },
  {
    id: 41,
    sku: "330456",
    name: "Transparent Lona Тарелка 25см ID Fine [12]",
    oldPrice: 640,
    price: 536,
    img: "/img/products/330456.jpg",
    brand: "ID Fine",
    cat: "Фарфор и керамическая посуда",
    collection: "bamboo",
    stock: 152,
  },
  {
    id: 42,
    sku: "120360",
    name: "Рюмка 65мл Сандра, Crystalex [6]",
    price: 326,
    img: "/img/products/120360.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 68,
  },
  {
    id: 43,
    sku: "70474",
    name: "Нарзанник 4-х функц. одноступен. нерж. MGsteel /1/",
    price: 189,
    img: "/img/products/70474.jpg",
    brand: "MGsteel",
    cat: "Барный инвентарь",
    collection: "serenity",
    stock: 45,
  },
  {
    id: 44,
    sku: "64236",
    name: "Емкость для соуса 700 мл. d=82 мм. h=238 мм. фигурная с крышкой белая MGprof /1/24/",
    oldPrice: 100,
    price: 76,
    img: "/img/products/64236.jpg",
    brand: "MGprof",
    cat: "Кухонный инвентарь",
    collection: "serenity",
    stock: 27,
  },
  {
    id: 45,
    sku: "120368",
    name: "Хайбол 450мл Тулипа Оптика, Crystalex [6]",
    price: 406,
    img: "/img/products/120368.jpg",
    brand: "Crystalex",
    cat: "Барное и ресторанное стекло",
    collection: "serenity",
    stock: 0,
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
  "Барный инвентарь": ["Mixology", "Manhattan", "Bar Tools", "Shaker"],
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
 * Подкатегория (серия) принадлежит категории: у каждой категории
 * свой набор серий. Иерархия строится сверху вниз - сначала категория,
 * потом её подкатегория, потом бренд и линейка.
 */

// условные характеристики: подкатегория, материал, вес и размер
// Серии распределяем по кругу внутри каждой категории - так товары
// распределены по сериям равномерно, а не «через одну».
const subCounters = {};
PRODUCTS.forEach((p) => {
  const own = SUBCATS_BY_CAT[p.cat] || [];
  if (own.length) {
    const n = subCounters[p.cat] || 0;
    subCounters[p.cat] = n + 1;
    p.sub = own[n % own.length];
  }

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
