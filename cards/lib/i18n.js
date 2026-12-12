/**
 * Website language (Arabic / English) for the public store. The owner and agent dashboards stay Arabic.
 * The choice lives in the «lang» cookie; Arabic is the default.
 */

export const LANGS = ["ar", "en"];
export const pickLang = (v) => (v === "en" ? "en" : "ar");

/** English names of the card companies. */
export const EN_TITLE = {
  libyana: "Libyana", almadar: "Almadar", ltt: "LTT Internet", pubg: "PUBG Mobile UC", freefire: "Free Fire Diamonds",
  jawaker: "Jawaker Tokens", mlbb: "Mobile Legends", fortnite: "Fortnite V-Bucks", roblox: "Roblox", cod: "Call of Duty Mobile",
  steam: "Steam Wallet", psn: "PlayStation", psplus: "PlayStation Plus", xbox: "Xbox", gamepass: "Xbox Game Pass",
  razer: "Razer Gold", googleplay: "Google Play", apple: "App Store & iTunes", amazon: "Amazon", shahid: "Shahid VIP",
  netflix: "Netflix", osn: "OSN+", tod: "TOD", youtube: "YouTube Premium", spotify: "Spotify Premium", anghami: "Anghami Plus",
  nintendo: "Nintendo eShop", minecraft: "Minecraft", zoom: "Zoom Pro", canva: "Canva Pro", duolingo: "Duolingo Plus",
  coc: "Clash of Clans", capcut: "CapCut Pro", wow: "World of Warcraft", claude: "Claude Pro", todmobile: "TOD Mobile",
  clashroyale: "Clash Royale", hsr: "Honkai: Star Rail", identityv: "Identity V", bloodstrike: "Blood Strike",
  alibaba: "Alibaba", aliexpress: "AliExpress", temu: "Temu", igverified: "Instagram Verified", fbverified: "Facebook Verified",
  waverified: "WhatsApp Business Verified", fbads: "Facebook Ads", igads: "Instagram Ads", fbfollowers: "Facebook Followers",
  fblikes: "Facebook Likes", fbviews: "Facebook Views", igfollowers: "Instagram Followers", iglikes: "Instagram Likes",
  igviews: "Instagram Views", gemini: "Gemini Pro", chatgpt: "ChatGPT Plus", discord: "Discord Nitro", bein: "beIN Sports",
  todsport: "TOD Sports", shahidsport: "Shahid VIP Sports", efootball: "eFootball Coins", fcmobile: "FC Mobile Points",
  valorant: "Valorant Points", shein: "SHEIN", binance: "Binance USDT", telegram: "Telegram Premium", snapchat: "Snapchat+",
  tiktok: "TikTok Coins",
};

const UNIT = {
  "دينار": "LYD", "شدة": "UC", "جوهرة": "Diamonds", "نقطة": "Points", "كوين": "Coins", "توكنز": "Tokens", "ذهب": "Gold",
  "إيكو": "Echoes", "شظية": "Shards", "في-باكس": "V-Bucks", "يوم": "Days", "(أمريكي)": "(US)", "أشهر": "Months",
  "شهر": "Month", "سنة": "Year", "ألتميت": "Ultimate", "جافا": "Java", "وبيدروك": "& Bedrock", "ممول": "",
};
const isArabic = (w) => /[؀-ۿ]/.test(w);

/** «ببجي 60 شدة» → «PUBG Mobile UC 60 UC»… shortened to the company name and the value in English. */
export function enOptionName(name, brand) {
  const title = EN_TITLE[brand];
  if (!title) return name;
  const inTitle = new Set(title.toLowerCase().split(/\s+/));
  const out = [];
  for (const w of String(name).split(/\s+/)) {
    if (!w) continue;
    if (UNIT[w] !== undefined) {
      const u = UNIT[w];
      if (!u) continue;
      // «شهر»/«سنة» with no number before them mean one month / one year
      if ((w === "شهر" || w === "سنة") && !/\d/.test(out[out.length - 1] || "")) out.push("1");
      if (u === "UC" && inTitle.has("uc")) { out.push("UC"); continue; }
      out.push(u);
    } else if (isArabic(w)) {
      continue;
    } else if (!inTitle.has(w.toLowerCase())) {
      out.push(w);
    }
  }
  return `${title} ${out.join(" ")}`.trim();
}

/** Words of the public website. */
export const T = {
  ar: {
    settings: "الإعدادات", country: "الدولة", libya: "ليبيا", currency: "العملة", dollar: "دولار ($)", language: "اللغة",
    allCards: "كل الكروت", myPanel: "لوحتي", myOrders: "طلباتي", myWallet: "محفظتي", logout: "تسجيل الخروج",
    agentLogin: "تسجيل دخول الوكلاء", agentNote: "الدخول للوكلاء المعتمدين فقط. تحصل على بيانات الدخول من الإدارة.",
    agentName: "اسم الوكيل", phone: "رقم الهاتف", code: "الرمز", login: "دخول", loggingIn: "جارٍ الدخول…",
    welcome: "أهلاً", search: "بحث", searchPh: "ابحث عن كرت: ليبيانا، ببجي، بلايستيشن…",
    resultsFor: (q) => `نتائج البحث عن «${q}»`, clear: "✕ مسح البحث", noMatch: (q) => `لا يوجد كرت باسم «${q}». جرّب كلمة أخرى.`,
    noCards: "لا توجد كروت حالياً", noSuggest: "لا يوجد كرت بهذا الاسم", from: "من", unavailable: "غير متوفر",
    unavailableNow: "غير متوفر حالياً", buy: "شراء", soon: "قريباً", close: "إغلاق", value: (n) => (n === 1 ? "فئة" : "فئات"),
    orderNow: "اطلب الآن", browse: "تصفح الكروت", priceFrom: "السعر يبدأ من", ads: "إعلانات", play: "تشغيل", pause: "إيقاف مؤقت",
    sound: "تشغيل الصوت", mute: "إيقاف الصوت", store: "متجر الكروت",
    heroTag: (n) => `🇱🇾 ليبيا · ${n} كرت متوفر الآن`, heroTitle: "كل كروت الشحن والألعاب", heroTitle2: "في مكان واحد",
    heroSub: "ليبيانا، المدار، LTT، beIN، ببجي، بلايستيشن، جوجل بلاي وأكثر — والكود يصلك بسرعة.",
  },
  en: {
    settings: "Settings", country: "Country", libya: "Libya", currency: "Currency", dollar: "US Dollar ($)", language: "Language",
    allCards: "All cards", myPanel: "My dashboard", myOrders: "My orders", myWallet: "My wallet", logout: "Log out",
    agentLogin: "Agent login", agentNote: "For approved agents only. Your login details come from the store.",
    agentName: "Agent name", phone: "Phone number", code: "Password", login: "Log in", loggingIn: "Logging in…",
    welcome: "Hello", search: "Search", searchPh: "Search a card: Libyana, PUBG, PlayStation…",
    resultsFor: (q) => `Results for “${q}”`, clear: "✕ Clear search", noMatch: (q) => `No card called “${q}”. Try another word.`,
    noCards: "No cards right now", noSuggest: "No card with this name", from: "From", unavailable: "Unavailable",
    unavailableNow: "Unavailable now", buy: "Buy", soon: "Soon", close: "Close", value: (n) => (n === 1 ? "option" : "options"),
    orderNow: "Order now", browse: "Browse cards", priceFrom: "Price from", ads: "Ads", play: "Play", pause: "Pause",
    sound: "Sound on", mute: "Sound off", store: "Cards Store",
    heroTag: (n) => `🇱🇾 Libya · ${n} cards available now`, heroTitle: "Every top-up and game card", heroTitle2: "in one place",
    heroSub: "Libyana, Almadar, LTT, beIN, PUBG, PlayStation, Google Play and more — your code arrives fast.",
  },
};
