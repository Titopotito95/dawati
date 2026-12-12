import { formatMoney, centsToInput } from "./money.js";
import { BRANDS } from "./catalog.js";
import { imageSrc, brandSrc } from "./cardImage.js";

/** Names for the one-card-per-brand grid (falls back to the brand's Arabic name). */
export const FAMILY_TITLE = {
  libyana: "ليبيانا",
  almadar: "المدار",
  ltt: "LTT إنترنت",
  psn: "بلايستيشن",
  psplus: "بلايستيشن بلس",
  xbox: "إكس بوكس",
  gamepass: "إكس بوكس جيم باس",
  razer: "رازر جولد",
  googleplay: "جوجل بلاي",
  apple: "آيتونز",
  amazon: "أمازون",
  shein: "شي إن",
  binance: "باينانس USDT",
  capcut: "كاب كات برو",
  gemini: "جيميني برو",
  coc: "كلاش أوف كلانس",
  clashroyale: "كلاش رويال",
  fbads: "إعلانات فيسبوك",
  igads: "إعلانات إنستغرام",
  fbfollowers: "متابعين فيسبوك",
  fblikes: "لايكات فيسبوك",
  fbviews: "مشاهدات فيسبوك",
  igfollowers: "متابعين إنستغرام",
  iglikes: "لايكات إنستغرام",
  igviews: "مشاهدات إنستغرام",
  igverified: "توثيق إنستغرام",
  fbverified: "توثيق فيسبوك",
  waverified: "توثيق واتساب بيزنس",
  alibaba: "علي بابا",
  aliexpress: "علي إكسبريس",
  temu: "تيمو",
  hsr: "هونكاي: ستار ريل",
  identityv: "آيدنتيتي في",
  bloodstrike: "بلود سترايك",
  wow: "وورلد أوف ووركرافت",
  claude: "Claude برو",
  todmobile: "TOD موبايل",
  nintendo: "نينتندو إي شوب",
  minecraft: "ماينكرافت",
  zoom: "زوم برو",
  canva: "كانفا برو",
  duolingo: "دولينجو بلس",
  bein: "بي إن سبورت",
  pubg: "شدات ببجي",
  freefire: "جواهر فري فاير",
};

/**
 * Groups the cards by brand (a card the owner added by hand is its own group), in list order.
 * The website and the owner's card page both use it; the owner's version carries editing data.
 */
export function families(products) {
  const map = new Map();
  for (const p of products) {
    const key = p.art_brand || `p:${p.id}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  }
  return [...map.entries()].map(([key, items]) => {
    const first = items[0];
    const brand = first.art_brand;
    const inStock = items.filter((p) => p.in_stock);
    const priced = inStock.filter((p) => p.price != null);
    const title = brand
      ? FAMILY_TITLE[brand] || (BRANDS[brand]?.ar || first.name).replace(/^بطاقة\s+/, "")
      : first.name;
    return {
      key,
      title,
      img: brand ? brandSrc(first) : imageSrc(first),
      count: items.length,
      available: inStock.length > 0,
      hidden: items.every((p) => p.active === false),
      minPrice: priced.length ? Math.min(...priced.map((p) => Number(p.price))) : null,
      from: priced.length ? formatMoney(Math.min(...priced.map((p) => Number(p.price)))) : "",
      options: items.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price == null ? "" : formatMoney(p.price),
        priced: p.price != null,
        inStock: !!p.in_stock,
        img: imageSrc(p),
        active: p.active !== false,
        priceInput: p.price == null ? "" : centsToInput(p.price),
        description: p.description || "",
      })),
    };
  });
}
