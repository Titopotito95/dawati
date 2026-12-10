/**
 * Ready-made card list (what card shops in Libya usually sell). The owner deletes what they do
 * not want, edits prices, and can bring deleted ones back with «إضافة الكروت الجاهزة».
 *
 * PRICES ARE STARTING ESTIMATES in the store currency ($): edit them to your real buying price
 * + profit. Libyan top-up cards (dinar value) were converted at about 7 LYD = 1 $.
 *
 * brand → artwork style (lib/cardArt.js). label → the big value printed on the card.
 */

export const BRANDS = {
  libyana: { word: "LIBYANA", ar: "ليبيانا", c1: "#5b1d8f", c2: "#c2187a", accent: "#ffd34d", ink: "#ffffff" },
  almadar: { word: "ALMADAR", ar: "المدار الجديد", c1: "#0b4fa3", c2: "#f26a21", accent: "#ffe08a", ink: "#ffffff", style: "almadar" },
  ltt: { word: "LTT 4G", ar: "ليبيا للاتصالات والتقنية", c1: "#0f3d5e", c2: "#14a3c7", accent: "#9be7ff", ink: "#ffffff" },
  pubg: { word: "PUBG MOBILE", ar: "شدات ببجي", c1: "#1a1a1a", c2: "#3a2f12", accent: "#f2a900", ink: "#f8e7b0" },
  freefire: { word: "FREE FIRE", ar: "جواهر فري فاير", c1: "#2a0b02", c2: "#ff6a00", accent: "#ffd000", ink: "#ffffff" },
  jawaker: { word: "JAWAKER", ar: "توكنز جواكر", c1: "#063d2a", c2: "#0f7a4c", accent: "#f5c542", ink: "#ffffff" },
  mlbb: { word: "MOBILE LEGENDS", ar: "جواهر موبايل ليجندز", c1: "#0b1f4d", c2: "#1f5fbf", accent: "#f3c96b", ink: "#ffffff" },
  fortnite: { word: "FORTNITE", ar: "في-باكس فورتنايت", c1: "#2b0a63", c2: "#1c7ff0", accent: "#ffe14d", ink: "#ffffff" },
  roblox: { word: "ROBLOX", ar: "بطاقة روبلوكس", c1: "#111418", c2: "#3d434b", accent: "#ffffff", ink: "#ffffff" },
  cod: { word: "CALL OF DUTY", ar: "نقاط كول أوف ديوتي موبايل", c1: "#0d0d0d", c2: "#3b4a2a", accent: "#c8f04a", ink: "#ffffff" },
  steam: { word: "STEAM", ar: "بطاقة ستيم", c1: "#0e1520", c2: "#2a475e", accent: "#66c0f4", ink: "#ffffff" },
  psn: { word: "PlayStation", ar: "بطاقة بلايستيشن (أمريكي)", c1: "#00246b", c2: "#0070d1", accent: "#ffffff", ink: "#ffffff" },
  psplus: { word: "PS Plus", ar: "اشتراك بلايستيشن بلس", c1: "#1b1b1b", c2: "#0050a8", accent: "#ffc43d", ink: "#ffffff" },
  xbox: { word: "XBOX", ar: "بطاقة إكس بوكس", c1: "#0b3d0b", c2: "#107c10", accent: "#d9f5d9", ink: "#ffffff" },
  gamepass: { word: "GAME PASS", ar: "إكس بوكس جيم باس ألتميت", c1: "#0a0a0a", c2: "#107c10", accent: "#9bf09b", ink: "#ffffff" },
  razer: { word: "RAZER GOLD", ar: "رازر جولد", c1: "#050505", c2: "#1d2b12", accent: "#44d62c", ink: "#ffffff" },
  googleplay: { word: "Google Play", ar: "بطاقة جوجل بلاي (أمريكي)", c1: "#f4f6f8", c2: "#dfe7ef", accent: "#01875f", ink: "#202124", stripes: ["#34a853", "#4285f4", "#fbbc04", "#ea4335"] },
  apple: { word: "App Store & iTunes", ar: "بطاقة آيتونز (أمريكي)", c1: "#f2f2f7", c2: "#d6d6de", accent: "#0a84ff", ink: "#1c1c1e", stripes: ["#ff375f", "#ff9f0a", "#30d158", "#0a84ff", "#bf5af2"] },
  amazon: { word: "amazon", ar: "بطاقة أمازون (أمريكي)", c1: "#131921", c2: "#232f3e", accent: "#ff9900", ink: "#ffffff", style: "amazon" },
  shahid: { word: "SHAHID VIP", ar: "اشتراك شاهد", c1: "#03130f", c2: "#0a4a3a", accent: "#00e3a5", ink: "#ffffff" },
  netflix: { word: "NETFLIX", ar: "اشتراك نتفليكس", c1: "#0a0a0a", c2: "#3a0507", accent: "#e50914", ink: "#ffffff" },
  osn: { word: "OSN+", ar: "اشتراك أو إس إن بلس", c1: "#140a24", c2: "#3d1a6e", accent: "#ff7a1a", ink: "#ffffff" },
  tod: { word: "TOD", ar: "اشتراك TOD (رياضة وأفلام)", c1: "#1a0638", c2: "#6a1bd1", accent: "#ff3d8b", ink: "#ffffff" },
  youtube: { word: "YouTube Premium", ar: "اشتراك يوتيوب بريميوم", c1: "#141414", c2: "#3b0b0b", accent: "#ff0033", ink: "#ffffff" },
  spotify: { word: "Spotify Premium", ar: "اشتراك سبوتيفاي", c1: "#0b0b0b", c2: "#123d22", accent: "#1ed760", ink: "#ffffff" },
  anghami: { word: "anghami PLUS", ar: "اشتراك أنغامي بلس", c1: "#1d0630", c2: "#7b1fa2", accent: "#e9a8ff", ink: "#ffffff" },
  nintendo: { word: "Nintendo eShop", ar: "بطاقة نينتندو إي شوب", c1: "#c4000f", c2: "#e60012", accent: "#ffd400", ink: "#ffffff" },
  minecraft: { word: "MINECRAFT", ar: "بطاقة ماينكرافت", c1: "#3b2a1a", c2: "#5b8a3a", accent: "#7ccf3c", ink: "#ffffff" },
  zoom: { word: "ZOOM PRO", ar: "اشتراك زوم برو", c1: "#0b5cff", c2: "#2d8cff", accent: "#ffffff", ink: "#ffffff" },
  canva: { word: "Canva Pro", ar: "اشتراك كانفا برو", c1: "#00c4cc", c2: "#7d2ae8", accent: "#ffffff", ink: "#ffffff" },
  duolingo: { word: "Duolingo Plus", ar: "اشتراك دولينجو", c1: "#58cc02", c2: "#89e219", accent: "#ffffff", ink: "#ffffff" },
  coc: { word: "Clash of Clans", ar: "جواهر كلاش أوف كلانس", c1: "#2a4a8a", c2: "#f5a623", accent: "#ffd34d", ink: "#ffffff" },
  capcut: { word: "CapCut", ar: "كاب كات برو", c1: "#eef1f5", c2: "#dfe5ec", accent: "#000000", ink: "#000000", style: "capcut" },
  wow: { word: "World of Warcraft", ar: "وقت لعب وورلد أوف ووركرافت", c1: "#10264a", c2: "#8a2a12", accent: "#f5c542", ink: "#ffffff" },
  claude: { word: "Claude Pro", ar: "اشتراك Claude برو", c1: "#2a140a", c2: "#b5562a", accent: "#e8c38a", ink: "#ffffff" },
  todmobile: { word: "TOD Mobile", ar: "اشتراك TOD موبايل", c1: "#0b1a3a", c2: "#1f8a2a", accent: "#7dff4d", ink: "#ffffff" },
  clashroyale: { word: "Clash Royale", ar: "جواهر كلاش رويال", c1: "#1f4fa0", c2: "#f5a623", accent: "#ffd34d", ink: "#ffffff" },
  gemini: { word: "Gemini Pro", ar: "اشتراك جوجل جيميني برو", c1: "#0b1030", c2: "#4b2a9a", accent: "#8ab4f8", ink: "#ffffff" },
  chatgpt: { word: "ChatGPT Plus", ar: "اشتراك شات جي بي تي", c1: "#0d0d0d", c2: "#0b3b30", accent: "#10a37f", ink: "#ffffff" },
  discord: { word: "Discord Nitro", ar: "ديسكورد نيترو", c1: "#23277a", c2: "#5865f2", accent: "#ffffff", ink: "#ffffff" },
  bein: { word: "beIN SPORTS", ar: "باقات بي إن سبورت", c1: "#2a0b4d", c2: "#6d2fa8", accent: "#ffffff", ink: "#ffffff", style: "bein" },
  todsport: { word: "TOD SPORTS", ar: "اشتراك TOD الرياضي", c1: "#1a0638", c2: "#6a1bd1", accent: "#ff3d8b", ink: "#ffffff" },
  shahidsport: { word: "SHAHID SPORT", ar: "شاهد VIP رياضة", c1: "#03130f", c2: "#0b5c3d", accent: "#00e3a5", ink: "#ffffff" },
  efootball: { word: "eFootball", ar: "كوينز إي فوتبول", c1: "#071a3d", c2: "#0a56c2", accent: "#7fe3ff", ink: "#ffffff" },
  fcmobile: { word: "FC MOBILE", ar: "نقاط FC موبايل", c1: "#050a0a", c2: "#0d3b2a", accent: "#00ff87", ink: "#ffffff" },
  valorant: { word: "VALORANT", ar: "نقاط فالورانت", c1: "#0f1923", c2: "#5a1820", accent: "#ff4655", ink: "#ffffff" },
  shein: { word: "SHEIN", ar: "بطاقة شي إن", c1: "#ffffff", c2: "#e9e9e9", accent: "#111111", ink: "#111111" },
  binance: { word: "BINANCE", ar: "بطاقة باينانس USDT", c1: "#0b0e11", c2: "#3a3110", accent: "#f0b90b", ink: "#ffffff", pack: true },
  telegram: { word: "Telegram Premium", ar: "تيليجرام بريميوم", c1: "#0b4a75", c2: "#229ed9", accent: "#c9ecff", ink: "#ffffff" },
  snapchat: { word: "Snapchat+", ar: "سناب شات بلس", c1: "#fffc00", c2: "#ffd600", accent: "#111111", ink: "#111111" },
  tiktok: { word: "TikTok", ar: "عملات تيك توك", c1: "#050505", c2: "#1a1a1a", accent: "#25f4ee", ink: "#ffffff", stripes: ["#25f4ee", "#fe2c55"] },
};

const TELECOM = "شحن رصيد ليبيا";
const SPORTS = "قنوات الكرة والرياضة";
const GAMES = "ألعاب";
const CONSOLES = "بلايستيشن وإكس بوكس وستيم";
const STORES = "بطاقات متاجر";
const SUBS = "اشتراكات ومشاهدة";
const APPS = "تطبيقات وتواصل";
const CRYPTO = "عملات رقمية";

const $ = (n) => Math.round(n * 100);

// [brand, name, category, price in $, label printed on the card, unit printed under it, description, sort?]
// Rows added later carry their own sort number so cards already in a store keep their order.
const ROWS = [
  ["libyana", "ليبيانا 10 دينار", TELECOM, 1.5, "10", "LYD", "كرت تعبئة رصيد ليبيانا"],
  ["libyana", "ليبيانا 20 دينار", TELECOM, 3, "20", "LYD", "كرت تعبئة رصيد ليبيانا"],
  ["libyana", "ليبيانا 30 دينار", TELECOM, 4.4, "30", "LYD", "كرت تعبئة رصيد ليبيانا"],
  ["libyana", "ليبيانا 50 دينار", TELECOM, 7.3, "50", "LYD", "كرت تعبئة رصيد ليبيانا", 45],
  ["almadar", "المدار 10 دينار", TELECOM, 1.5, "10", "LYD", "كرت تعبئة رصيد المدار الجديد"],
  ["almadar", "المدار 20 دينار", TELECOM, 3, "20", "LYD", "كرت تعبئة رصيد المدار الجديد"],
  ["almadar", "المدار 30 دينار", TELECOM, 4.4, "30", "LYD", "كرت تعبئة رصيد المدار الجديد"],
  ["almadar", "المدار 40 دينار", TELECOM, 5.9, "40", "LYD", "كرت تعبئة رصيد المدار الجديد", 82],
  ["almadar", "المدار 50 دينار", TELECOM, 7.3, "50", "LYD", "كرت تعبئة رصيد المدار الجديد", 85],
  ["ltt", "LTT إنترنت 5 دينار", TELECOM, 0.75, "5", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية", 85],
  ["ltt", "LTT إنترنت 10 دينار", TELECOM, 1.5, "10", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية"],
  ["ltt", "LTT إنترنت 20 دينار", TELECOM, 3, "20", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية", 95],
  ["ltt", "LTT إنترنت 30 دينار", TELECOM, 4.4, "30", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية", 105],
  ["ltt", "LTT إنترنت 50 دينار", TELECOM, 7.3, "50", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية", 110],
  ["ltt", "LTT إنترنت 100 دينار", TELECOM, 14.6, "100", "LYD", "كرت شحن إنترنت ليبيا للاتصالات والتقنية", 115],

  ["bein", "بي إن سبورت شهر", SPORTS, 20, "1", "MONTH", "تجديد باقة beIN SPORTS — اكتب رقم كرت/رسيفر beIN في الملاحظة", 111],
  ["bein", "بي إن سبورت 3 أشهر", SPORTS, 55, "3", "MONTHS", "تجديد باقة beIN SPORTS — اكتب رقم كرت/رسيفر beIN في الملاحظة", 112],
  ["bein", "بي إن سبورت 6 أشهر", SPORTS, 95, "6", "MONTHS", "تجديد باقة beIN SPORTS — اكتب رقم كرت/رسيفر beIN في الملاحظة", 113],
  ["bein", "بي إن سبورت سنة", SPORTS, 170, "12", "MONTHS", "تجديد باقة beIN SPORTS — اكتب رقم كرت/رسيفر beIN في الملاحظة", 114],
  ["todsport", "TOD رياضة 3 أشهر", SPORTS, 40, "3", "MONTHS", "اشتراك TOD لمشاهدة مباريات beIN على الجوال والتلفاز الذكي", 115],
  ["todsport", "TOD رياضة سنة", SPORTS, 140, "12", "MONTHS", "اشتراك TOD لمشاهدة مباريات beIN على الجوال والتلفاز الذكي", 116],
  ["shahidsport", "شاهد VIP رياضة شهر", SPORTS, 12, "1", "MONTH", "اشتراك شاهد VIP مع باقة الرياضة", 117],

  ["pubg", "ببجي 60 شدة", GAMES, 1.1, "60", "UC", "شدات ببجي موبايل (كود)"],
  ["pubg", "ببجي 325 شدة", GAMES, 5.2, "325", "UC", "شدات ببجي موبايل (كود)"],
  ["pubg", "ببجي 660 شدة", GAMES, 10.4, "660", "UC", "شدات ببجي موبايل (كود)"],
  ["pubg", "ببجي 1800 شدة", GAMES, 26, "1800", "UC", "شدات ببجي موبايل (كود)"],
  ["pubg", "ببجي 3850 شدة", GAMES, 52, "3850", "UC", "شدات ببجي موبايل (كود)"],
  ["pubg", "ببجي 8100 شدة", GAMES, 104, "8100", "UC", "شدات ببجي موبايل (كود)"],
  ["freefire", "فري فاير 100 جوهرة", GAMES, 1.1, "100", "DIAMONDS", "جواهر فري فاير"],
  ["freefire", "فري فاير 210 جوهرة", GAMES, 2.2, "210", "DIAMONDS", "جواهر فري فاير"],
  ["freefire", "فري فاير 530 جوهرة", GAMES, 5.3, "530", "DIAMONDS", "جواهر فري فاير"],
  ["freefire", "فري فاير 1080 جوهرة", GAMES, 10.5, "1080", "DIAMONDS", "جواهر فري فاير"],
  ["freefire", "فري فاير 2200 جوهرة", GAMES, 21, "2200", "DIAMONDS", "جواهر فري فاير"],
  ["jawaker", "جواكر 10,000 توكنز", GAMES, 2.2, "10K", "TOKENS", "توكنز جواكر"],
  ["jawaker", "جواكر 30,000 توكنز", GAMES, 6.3, "30K", "TOKENS", "توكنز جواكر"],
  ["jawaker", "جواكر 100,000 توكنز", GAMES, 20, "100K", "TOKENS", "توكنز جواكر"],
  ["mlbb", "موبايل ليجندز 86 جوهرة", GAMES, 1.7, "86", "DIAMONDS", "جواهر موبايل ليجندز"],
  ["mlbb", "موبايل ليجندز 172 جوهرة", GAMES, 3.3, "172", "DIAMONDS", "جواهر موبايل ليجندز"],
  ["mlbb", "موبايل ليجندز 514 جوهرة", GAMES, 9.6, "514", "DIAMONDS", "جواهر موبايل ليجندز"],
  ["cod", "كول أوف ديوتي 80 نقطة", GAMES, 1.1, "80", "CP", "نقاط كول أوف ديوتي موبايل"],
  ["cod", "كول أوف ديوتي 420 نقطة", GAMES, 5.3, "420", "CP", "نقاط كول أوف ديوتي موبايل"],
  ["fortnite", "فورتنايت 1000 في-باكس", GAMES, 9.5, "1000", "V-BUCKS", "في-باكس فورتنايت"],
  ["fortnite", "فورتنايت 2800 في-باكس", GAMES, 24, "2800", "V-BUCKS", "في-باكس فورتنايت"],
  ["roblox", "روبلوكس 10$", GAMES, 10.5, "$10", "ROBUX CARD", "بطاقة روبلوكس (روبوكس)"],
  ["roblox", "روبلوكس 25$", GAMES, 26, "$25", "ROBUX CARD", "بطاقة روبلوكس (روبوكس)"],
  ["efootball", "إي فوتبول 550 كوين", GAMES, 5.3, "550", "COINS", "كوينز eFootball (بيس)", 341],
  ["efootball", "إي فوتبول 1040 كوين", GAMES, 10.4, "1040", "COINS", "كوينز eFootball (بيس)", 342],
  ["efootball", "إي فوتبول 2130 كوين", GAMES, 21, "2130", "COINS", "كوينز eFootball (بيس)", 343],
  ["fcmobile", "FC موبايل 500 نقطة", GAMES, 5.3, "500", "FC POINTS", "نقاط EA SPORTS FC Mobile", 344],
  ["fcmobile", "FC موبايل 1070 نقطة", GAMES, 10.4, "1070", "FC POINTS", "نقاط EA SPORTS FC Mobile", 345],
  ["valorant", "فالورانت 475 نقطة", GAMES, 5.3, "475", "VP", "نقاط فالورانت", 346],

  ["psn", "بلايستيشن 10$ (أمريكي)", CONSOLES, 10.5, "$10", "PSN US", "بطاقة بلايستيشن ستور — حساب أمريكي"],
  ["psn", "بلايستيشن 25$ (أمريكي)", CONSOLES, 26, "$25", "PSN US", "بطاقة بلايستيشن ستور — حساب أمريكي"],
  ["psn", "بلايستيشن 50$ (أمريكي)", CONSOLES, 51.5, "$50", "PSN US", "بطاقة بلايستيشن ستور — حساب أمريكي"],
  ["psn", "بلايستيشن 100$ (أمريكي)", CONSOLES, 102, "$100", "PSN US", "بطاقة بلايستيشن ستور — حساب أمريكي"],
  ["psplus", "بلايستيشن بلس 3 أشهر", CONSOLES, 26, "3", "MONTHS", "اشتراك PS Plus Essential"],
  ["psplus", "بلايستيشن بلس 12 شهر", CONSOLES, 82, "12", "MONTHS", "اشتراك PS Plus Essential"],
  ["xbox", "إكس بوكس 10$ (أمريكي)", CONSOLES, 10.5, "$10", "XBOX US", "بطاقة إكس بوكس — حساب أمريكي"],
  ["xbox", "إكس بوكس 25$ (أمريكي)", CONSOLES, 26, "$25", "XBOX US", "بطاقة إكس بوكس — حساب أمريكي"],
  ["gamepass", "جيم باس ألتميت شهر", CONSOLES, 18, "1", "MONTH", "Xbox Game Pass Ultimate"],
  ["steam", "ستيم 10$", CONSOLES, 10.8, "$10", "STEAM WALLET", "بطاقة محفظة ستيم"],
  ["steam", "ستيم 20$", CONSOLES, 21, "$20", "STEAM WALLET", "بطاقة محفظة ستيم"],
  ["steam", "ستيم 50$", CONSOLES, 52, "$50", "STEAM WALLET", "بطاقة محفظة ستيم"],
  ["razer", "رازر جولد 10$", CONSOLES, 10.5, "$10", "RAZER GOLD", "رصيد رازر جولد (لشحن الألعاب)"],
  ["razer", "رازر جولد 25$", CONSOLES, 26, "$25", "RAZER GOLD", "رصيد رازر جولد (لشحن الألعاب)"],
  ["razer", "رازر جولد 50$", CONSOLES, 51.5, "$50", "RAZER GOLD", "رصيد رازر جولد (لشحن الألعاب)"],

  ["googleplay", "جوجل بلاي 5$ (أمريكي)", STORES, 5.4, "$5", "GIFT CARD", "بطاقة جوجل بلاي — حساب أمريكي"],
  ["googleplay", "جوجل بلاي 10$ (أمريكي)", STORES, 10.6, "$10", "GIFT CARD", "بطاقة جوجل بلاي — حساب أمريكي"],
  ["googleplay", "جوجل بلاي 25$ (أمريكي)", STORES, 26, "$25", "GIFT CARD", "بطاقة جوجل بلاي — حساب أمريكي"],
  ["googleplay", "جوجل بلاي 50$ (أمريكي)", STORES, 51.5, "$50", "GIFT CARD", "بطاقة جوجل بلاي — حساب أمريكي"],
  ["apple", "آيتونز 5$ (أمريكي)", STORES, 5.4, "$5", "GIFT CARD", "بطاقة آبل / آيتونز — حساب أمريكي"],
  ["apple", "آيتونز 10$ (أمريكي)", STORES, 10.6, "$10", "GIFT CARD", "بطاقة آبل / آيتونز — حساب أمريكي"],
  ["apple", "آيتونز 25$ (أمريكي)", STORES, 26, "$25", "GIFT CARD", "بطاقة آبل / آيتونز — حساب أمريكي"],
  ["apple", "آيتونز 50$ (أمريكي)", STORES, 51.5, "$50", "GIFT CARD", "بطاقة آبل / آيتونز — حساب أمريكي"],
  ["apple", "آيتونز 100$ (أمريكي)", STORES, 102, "$100", "GIFT CARD", "بطاقة آبل / آيتونز — حساب أمريكي"],
  ["amazon", "أمازون 25$ (أمريكي)", STORES, 26, "$25", "GIFT CARD", "بطاقة أمازون — حساب أمريكي"],
  ["shein", "شي إن 25$", STORES, 26, "$25", "GIFT CARD", "بطاقة شي إن — تأكد من منطقة حساب الزبون (أمريكي / خليجي)", 591],
  ["shein", "شي إن 50$", STORES, 51.5, "$50", "GIFT CARD", "بطاقة شي إن — تأكد من منطقة حساب الزبون (أمريكي / خليجي)", 592],
  ["shein", "شي إن 100$", STORES, 102, "$100", "GIFT CARD", "بطاقة شي إن — تأكد من منطقة حساب الزبون (أمريكي / خليجي)", 593],
  ["binance", "باينانس 10 USDT", CRYPTO, 10.5, "10", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 594],
  ["binance", "باينانس 20 USDT", CRYPTO, 20.8, "20", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 595],
  ["binance", "باينانس 25 USDT", CRYPTO, 26, "25", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 596],
  ["binance", "باينانس 40 USDT", CRYPTO, 41.5, "40", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 597],
  ["binance", "باينانس 50 USDT", CRYPTO, 51.5, "50", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 598],
  ["binance", "باينانس 100 USDT", CRYPTO, 102.5, "100", "USDT", "بطاقة باينانس (Binance / بايننس) — رصيد USDT يُضاف لمحفظة الزبون في باينانس", 599],

  ["shahid", "شاهد VIP شهر", SUBS, 7, "1", "MONTH", "اشتراك شاهد VIP"],
  ["shahid", "شاهد VIP 3 أشهر", SUBS, 19, "3", "MONTHS", "اشتراك شاهد VIP"],
  ["shahid", "شاهد VIP سنة", SUBS, 65, "12", "MONTHS", "اشتراك شاهد VIP"],
  ["netflix", "نتفليكس شهر", SUBS, 10, "1", "MONTH", "اشتراك نتفليكس"],
  ["netflix", "نتفليكس 3 أشهر", SUBS, 28, "3", "MONTHS", "اشتراك نتفليكس"],
  ["osn", "OSN+ شهر", SUBS, 8, "1", "MONTH", "اشتراك أو إس إن بلس"],
  ["tod", "TOD شهر", SUBS, 15, "1", "MONTH", "اشتراك TOD — رياضة وأفلام"],
  ["youtube", "يوتيوب بريميوم شهر", SUBS, 8, "1", "MONTH", "اشتراك يوتيوب بريميوم"],
  ["spotify", "سبوتيفاي بريميوم شهر", SUBS, 6, "1", "MONTH", "اشتراك سبوتيفاي بريميوم"],
  ["anghami", "أنغامي بلس شهر", SUBS, 5, "1", "MONTH", "اشتراك أنغامي بلس"],

  ["chatgpt", "ChatGPT Plus شهر", APPS, 22, "1", "MONTH", "اشتراك شات جي بي تي بلس"],
  ["gemini", "جيميني برو شهر", APPS, 22, "1", "MONTH", "اشتراك Google AI Pro (جيميني برو): أقوى نماذج Gemini، و2 تيرابايت مساحة على Google Drive، ويعمل في Gmail وDocs. يُفعَّل على حساب جوجل الخاص بالزبون.", 1071],
  ["gemini", "جيميني برو 3 أشهر", APPS, 60, "3", "MONTHS", "اشتراك Google AI Pro (جيميني برو): أقوى نماذج Gemini، و2 تيرابايت مساحة على Google Drive، ويعمل في Gmail وDocs. يُفعَّل على حساب جوجل الخاص بالزبون.", 1072],
  ["gemini", "جيميني برو سنة", APPS, 220, "12", "MONTHS", "اشتراك Google AI Pro (جيميني برو): أقوى نماذج Gemini، و2 تيرابايت مساحة على Google Drive، ويعمل في Gmail وDocs. يُفعَّل على حساب جوجل الخاص بالزبون.", 1073],
  ["nintendo", "نينتندو إي شوب 10$", CONSOLES, 10.5, "$10", "ESHOP US", "بطاقة نينتندو إي شوب — حساب أمريكي", 1011],
  ["nintendo", "نينتندو إي شوب 20$", CONSOLES, 21, "$20", "ESHOP US", "بطاقة نينتندو إي شوب — حساب أمريكي", 1012],
  ["nintendo", "نينتندو إي شوب 50$", CONSOLES, 51.5, "$50", "ESHOP US", "بطاقة نينتندو إي شوب — حساب أمريكي", 1013],
  ["minecraft", "ماينكرافت 1720 كوين", GAMES, 10.5, "1720", "COINS", "عملات ماينكرافت (Minecoins)", 1021],
  ["minecraft", "ماينكرافت جافا وبيدروك", GAMES, 30, "PC", "GAME", "لعبة ماينكرافت كاملة للكمبيوتر", 1022],
  ["zoom", "زوم برو شهر", APPS, 16, "1", "MONTH", "اشتراك Zoom Pro لمدة شهر", 1031],
  ["canva", "كانفا برو شهر", APPS, 14, "1", "MONTH", "اشتراك Canva Pro لمدة شهر", 1041],
  ["canva", "كانفا برو سنة", APPS, 120, "12", "MONTHS", "اشتراك Canva Pro لمدة سنة", 1042],
  ["duolingo", "دولينجو بلس شهر", APPS, 8, "1", "MONTH", "اشتراك Duolingo Plus (Super) لمدة شهر", 1051],
  ["duolingo", "دولينجو بلس سنة", APPS, 65, "12", "MONTHS", "اشتراك Duolingo Plus (Super) لمدة سنة", 1052],
  ["clashroyale", "كلاش رويال 500 جوهرة", GAMES, 5.2, "500", "GEMS", "جواهر كلاش رويال — تُشحن على حساب اللاعب في اللعبة", 1091],
  ["clashroyale", "كلاش رويال 1200 جوهرة", GAMES, 10.5, "1200", "GEMS", "جواهر كلاش رويال — تُشحن على حساب اللاعب في اللعبة", 1092],
  ["clashroyale", "كلاش رويال 2500 جوهرة", GAMES, 21, "2500", "GEMS", "جواهر كلاش رويال — تُشحن على حساب اللاعب في اللعبة", 1093],
  ["clashroyale", "كلاش رويال 6500 جوهرة", GAMES, 52, "6500", "GEMS", "جواهر كلاش رويال — تُشحن على حساب اللاعب في اللعبة", 1094],
  ["wow", "وورلد أوف ووركرافت 30 يوم", GAMES, 15, "30", "DAYS", "وقت لعب World of Warcraft (Game Time) لمدة 30 يوماً — يُضاف إلى حساب Battle.net", 1101],
  ["wow", "وورلد أوف ووركرافت 60 يوم", GAMES, 30, "60", "DAYS", "وقت لعب World of Warcraft (Game Time) لمدة 60 يوماً — يُضاف إلى حساب Battle.net", 1102],
  ["claude", "Claude برو شهر", APPS, 22, "1", "MONTH", "اشتراك Claude Pro من Anthropic لمدة شهر: استخدام أكثر وأحدث النماذج — يُفعَّل على حساب الزبون", 1111],
  ["claude", "Claude برو سنة", APPS, 220, "12", "MONTHS", "اشتراك Claude Pro من Anthropic لمدة سنة: استخدام أكثر وأحدث النماذج — يُفعَّل على حساب الزبون", 1112],
  ["todmobile", "TOD موبايل شهر", SUBS, 8, "1", "MONTH", "اشتراك TOD موبايل: مباريات وقنوات TOD على الهاتف فقط، لمدة شهر", 1121],
  ["todmobile", "TOD موبايل 3 أشهر", SUBS, 22, "3", "MONTHS", "اشتراك TOD موبايل: مباريات وقنوات TOD على الهاتف فقط، لمدة 3 أشهر", 1122],
  ["todmobile", "TOD موبايل سنة", SUBS, 80, "12", "MONTHS", "اشتراك TOD موبايل: مباريات وقنوات TOD على الهاتف فقط، لمدة سنة", 1123],
  ["coc", "كلاش أوف كلانس 500 جوهرة", GAMES, 5.2, "500", "GEMS", "جواهر كلاش أوف كلانس (كود)", 1061],
  ["coc", "كلاش أوف كلانس 1200 جوهرة", GAMES, 10.5, "1200", "GEMS", "جواهر كلاش أوف كلانس (كود)", 1062],
  ["coc", "كلاش أوف كلانس 2500 جوهرة", GAMES, 21, "2500", "GEMS", "جواهر كلاش أوف كلانس (كود)", 1063],
  ["coc", "كلاش أوف كلانس 6500 جوهرة", GAMES, 52, "6500", "GEMS", "جواهر كلاش أوف كلانس (كود)", 1064],
  ["capcut", "كاب كات برو شهر", APPS, 9, "1", "MONTH", "اشتراك CapCut Pro لمدة شهر — يُفعَّل على حساب الزبون", 1001],
  ["capcut", "كاب كات برو 3 أشهر", APPS, 24, "3", "MONTHS", "اشتراك CapCut Pro لمدة 3 أشهر — يُفعَّل على حساب الزبون", 1002],
  ["capcut", "كاب كات برو سنة", APPS, 80, "12", "MONTHS", "اشتراك CapCut Pro لمدة سنة — يُفعَّل على حساب الزبون", 1003],
  ["discord", "ديسكورد نيترو شهر", APPS, 10.5, "1", "MONTH", "اشتراك ديسكورد نيترو"],
  ["tiktok", "تيك توك 350 عملة", APPS, 5, "350", "COINS", "عملات تيك توك"],
  ["tiktok", "تيك توك 1400 عملة", APPS, 19, "1400", "COINS", "عملات تيك توك"],
  ["telegram", "تيليجرام بريميوم 3 أشهر", APPS, 14, "3", "MONTHS", "اشتراك تيليجرام بريميوم — اكتب يوزر الزبون في الملاحظة"],
  ["telegram", "تيليجرام بريميوم سنة", APPS, 38, "12", "MONTHS", "اشتراك تيليجرام بريميوم — اكتب يوزر الزبون في الملاحظة"],
  ["snapchat", "سناب شات بلس شهر", APPS, 4.5, "1", "MONTH", "اشتراك سناب شات بلس"],
];

let n = 0;
/**
 * Real card pictures in public/cards/ (made from the photos the owner sent). A card listed here
 * shows that picture; the others show the drawn card until the owner sets one with «تعديل».
 */
export const PICTURES = {
  "ليبيانا 10 دينار": "/cards/libyana-10.webp",
  "ليبيانا 20 دينار": "/cards/libyana-20.webp",
  "ليبيانا 30 دينار": "/cards/libyana-30.webp",
  "ليبيانا 50 دينار": "/cards/libyana-50.webp",
};
/** Bump when PICTURES changes, so running stores pick up the new pictures once. */
export const PICTURES_VERSION = 1;

export const CATALOG = ROWS.map(([brand, name, category, price, label, unit, description, sort]) => ({
  brand,
  name,
  category,
  price: $(price),
  label,
  unit,
  description,
  sort: sort ?? (++n) * 10,
  picture: PICTURES[name] || null,
}));

/**
 * Cards added to the list after stores were already running. Each group is added once,
 * automatically, to every store that started before it (names must match CATALOG).
 */
export const CATALOG_UPDATES = [
  { key: "catalog_add_50_lyd", names: ["ليبيانا 50 دينار", "المدار 50 دينار"] },
  {
    key: "catalog_add_sports_shein",
    names: [
      "بي إن سبورت شهر", "بي إن سبورت 3 أشهر", "بي إن سبورت 6 أشهر", "بي إن سبورت سنة",
      "TOD رياضة 3 أشهر", "TOD رياضة سنة", "شاهد VIP رياضة شهر",
      "إي فوتبول 550 كوين", "إي فوتبول 1040 كوين", "إي فوتبول 2130 كوين",
      "FC موبايل 500 نقطة", "FC موبايل 1070 نقطة", "فالورانت 475 نقطة",
      "شي إن 25$", "شي إن 50$", "شي إن 100$",
      "تيليجرام بريميوم 3 أشهر", "تيليجرام بريميوم سنة", "سناب شات بلس شهر",
    ],
  },
  { key: "catalog_add_almadar_40", names: ["المدار 40 دينار"] },
  {
    key: "catalog_add_binance",
    names: ["باينانس 10 USDT", "باينانس 20 USDT", "باينانس 25 USDT", "باينانس 40 USDT", "باينانس 50 USDT", "باينانس 100 USDT"],
  },
  {
    key: "catalog_add_more_apps",
    names: ["نينتندو إي شوب 10$", "نينتندو إي شوب 20$", "نينتندو إي شوب 50$", "ماينكرافت 1720 كوين", "ماينكرافت جافا وبيدروك",
      "زوم برو شهر", "كانفا برو شهر", "كانفا برو سنة", "دولينجو بلس شهر", "دولينجو بلس سنة"],
  },
  { key: "catalog_ltt_values", names: ["LTT إنترنت 5 دينار", "LTT إنترنت 20 دينار", "LTT إنترنت 30 دينار", "LTT إنترنت 100 دينار"] },
  { key: "catalog_add_coc", names: ["كلاش أوف كلانس 500 جوهرة", "كلاش أوف كلانس 1200 جوهرة", "كلاش أوف كلانس 2500 جوهرة", "كلاش أوف كلانس 6500 جوهرة"] },
  { key: "catalog_add_wow_claude_todmobile_cr", names: ["كلاش رويال 500 جوهرة", "كلاش رويال 1200 جوهرة", "كلاش رويال 2500 جوهرة", "كلاش رويال 6500 جوهرة",
    "وورلد أوف ووركرافت 30 يوم", "وورلد أوف ووركرافت 60 يوم", "Claude برو شهر", "Claude برو سنة", "TOD موبايل شهر", "TOD موبايل 3 أشهر", "TOD موبايل سنة"] },
  { key: "catalog_add_gemini", names: ["جيميني برو شهر", "جيميني برو 3 أشهر", "جيميني برو سنة"] },
  { key: "catalog_add_capcut", names: ["كاب كات برو شهر", "كاب كات برو 3 أشهر", "كاب كات برو سنة"] },
];
