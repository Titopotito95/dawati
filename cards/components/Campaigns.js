import { BRAND_PICTURES } from "@/lib/cardImage";

/**
 * Built-in campaigns for the top of the website: each one sells a real digital product of the
 * store (cards, subscriptions, top-ups) with its own scene — floating cards, glowing codes,
 * coins and light trails, drawn by the browser from the store's own card pictures.
 * No consoles, controllers or physical products.
 */
export const CAMPAIGNS = [
  { id: "c-psplus", theme: "psplus", family: "psplus", cards: ["psplus", "psn"], tab: "بلايستيشن بلس",
    tag: "اشتراك رقمي", title: "بلايستيشن بلس", sub: "ألعاب شهرية واللعب أونلاين مع أصدقائك. الكود يصلك على لوحتك فوراً.", chips: ["1 شهر", "3 أشهر", "12 شهر"] },
  { id: "c-pubg", theme: "pubg", family: "pubg", cards: ["pubg"], tab: "شدات ببجي",
    tag: "شحن فوري", title: "شدات ببجي UC", sub: "اشحن شداتك على حسابك بسرعة وأمان، بكل الفئات.", chips: ["60", "325", "660", "1800 UC"] },
  // The streaming campaign shows only the services the store has right now (first ones in this list).
  { id: "c-cinema", theme: "cinema", pick: ["netflix", "shahid", "osn", "shahidsport", "tod", "bein"], tab: "اشتراكات المشاهدة",
    tag: "مشاهدة بلا حدود", title: "اشتراكات المشاهدة", sub: "أفلام ومسلسلات ومباريات، اشتراكك جاهز خلال دقائق.", chips: [] },
  { id: "c-shein", theme: "shein", pick: ["shein", "temu", "alibaba", "aliexpress", "amazon"], max: 3, tab: "بطاقات التسوق",
    tag: "تسوق أونلاين", title: "بطاقات التسوق", sub: "شي إن وتيمو وعلي بابا — رصيد تسوق رقمي يصلك بكود.", chips: [] },
  { id: "c-gamepass", theme: "gamepass", family: "gamepass", cards: ["gamepass", "xbox"], tab: "جيم باس",
    tag: "اشتراك رقمي", title: "إكس بوكس جيم باس", sub: "مئات الألعاب في اشتراك واحد، على الجهاز والكمبيوتر والسحابة.", chips: ["Ultimate", "PC", "Core"] },
  { id: "c-steam", theme: "steam", family: "steam", cards: ["steam"], tab: "ستيم",
    tag: "محفظة رقمية", title: "رصيد ستيم", sub: "اشحن محفظة ستيم واشترِ ألعاب الكمبيوتر التي تحبها.", chips: ["5$", "10$", "20$", "50$"] },
  { id: "c-chatgpt", theme: "ai", pick: ["chatgpt", "claude", "gemini"], max: 3, tab: "الذكاء الاصطناعي",
    tag: "ذكاء اصطناعي", title: "اشتراكات الذكاء الاصطناعي", sub: "ChatGPT وClaude وGemini — للدراسة والعمل والإبداع، يُفعَّل على حسابك.", chips: [] },
  { id: "c-offers", theme: "offers", family: "", cards: ["libyana", "googleplay", "razer", "fortnite", "roblox", "almadar"], tab: "عروض خاصة",
    tag: "عروض خاصة", title: "كل الكروت في مكان واحد", sub: "بطاقات ألعاب، شحن رصيد، اشتراكات وهدايا رقمية — الكود يصلك بسرعة.", chips: ["بطاقات", "اشتراكات", "شحن ألعاب"] },
];

/** The same campaigns in English (chips that are card names come from the cards themselves). */
export const CAMPAIGNS_EN = {
  "c-psplus": { tab: "PlayStation Plus", tag: "Digital subscription", title: "PlayStation Plus", sub: "Monthly games and online play with friends. Your code arrives in your dashboard.", chips: ["1 Month", "3 Months", "12 Months"] },
  "c-pubg": { tab: "PUBG UC", tag: "Instant top-up", title: "PUBG Mobile UC", sub: "Top up UC on your account, fast and safe, in every amount.", chips: ["60", "325", "660", "1800 UC"] },
  "c-cinema": { tab: "Streaming", tag: "Watch without limits", title: "Streaming subscriptions", sub: "Movies, series and matches — your subscription is ready in minutes.", chips: [] },
  "c-shein": { tab: "Shopping cards", tag: "Online shopping", title: "Shopping gift cards", sub: "SHEIN, Temu and Alibaba — digital shopping credit delivered as a code.", chips: [] },
  "c-gamepass": { tab: "Game Pass", tag: "Digital subscription", title: "Xbox Game Pass", sub: "Hundreds of games in one subscription, on console, PC and cloud.", chips: ["Ultimate", "PC", "Core"] },
  "c-steam": { tab: "Steam", tag: "Digital wallet", title: "Steam Wallet", sub: "Top up your Steam wallet and buy the PC games you love.", chips: ["5$", "10$", "20$", "50$"] },
  "c-chatgpt": { tab: "AI", tag: "Artificial intelligence", title: "AI subscriptions", sub: "ChatGPT, Claude and Gemini — for study, work and creativity, activated on your account.", chips: [] },
  "c-offers": { tab: "Special offers", tag: "Special offers", title: "Every card in one place", sub: "Game cards, mobile top-ups, subscriptions and digital gifts — your code arrives fast.", chips: ["Gift cards", "Subscriptions", "Game top-ups"] },
};

const img = (k) => BRAND_PICTURES[k] || "";
const code = "XXXX-XXXX-XXXX";

/** The moving picture of one campaign (fills the banner; the text sits on top, on the other side). */
export function CampaignScene({ theme, cards }) {
  const c = cards.map(img).filter(Boolean);
  return (
    <div className={`camp camp-${theme}`} aria-hidden="true">
      <span className="camp-glow camp-glow-a" />
      <span className="camp-glow camp-glow-b" />
      {theme === "psplus" ? (
        <>
          <span className="camp-floor" />
          <span className="camp-rays" />
          {c[1] ? <img className="camp-card c-back" src={c[1]} alt="" /> : null}
          <img className="camp-card c-front" src={c[0]} alt="" />
          <span className="camp-code">{code}</span>
          {["＋", "＋", "＋", "＋"].map((t, i) => <i key={i} className={`camp-sym s${i}`}>{t}</i>)}
        </>
      ) : theme === "pubg" ? (
        <>
          <span className="camp-trail t1" /><span className="camp-trail t2" />
          <img className="camp-card c-hero" src={c[0]} alt="" />
          {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={`camp-coin k${i}`}>UC</i>)}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <i key={i} className={`camp-ember e${i}`} />)}
        </>
      ) : theme === "cinema" ? (
        <>
          <span className="camp-beam b1" /><span className="camp-beam b2" />
          <img className="camp-card c-left" src={c[0]} alt="" />
          {c[1] ? <img className="camp-card c-right" src={c[1]} alt="" /> : null}
          <span className="camp-film" />
        </>
      ) : theme === "shein" ? (
        <>
          <span className="camp-silk" />
          {c[2] ? <img className="camp-card c-elegant e3" src={c[2]} alt="" /> : null}
          {c[1] ? <img className="camp-card c-elegant e2" src={c[1]} alt="" /> : null}
          <img className="camp-card c-elegant e1" src={c[0]} alt="" />
          {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={`camp-spark p${i}`} />)}
        </>
      ) : theme === "gamepass" ? (
        <>
          <span className="camp-grid" />
          <span className="camp-trail g1" /><span className="camp-trail g2" /><span className="camp-trail g3" />
          {c[1] ? <img className="camp-card c-back" src={c[1]} alt="" /> : null}
          <img className="camp-card c-front" src={c[0]} alt="" />
        </>
      ) : theme === "steam" ? (
        <>
          <span className="camp-net" />
          <img className="camp-card c-tilt" src={c[0]} alt="" />
          <div className="camp-wallet">
            <b>STEAM WALLET CODE</b>
            <span>{code}</span>
            <i className="camp-ok">✓ <span className="ar-only">جاهز</span><span className="en-only">Ready</span></i>
          </div>
        </>
      ) : theme === "ai" ? (
        <>
          <svg className="camp-neural" viewBox="0 0 600 400" preserveAspectRatio="none">
            {[[80, 80, 220, 160], [220, 160, 380, 90], [220, 160, 300, 300], [380, 90, 520, 180], [300, 300, 520, 180], [80, 300, 220, 160], [80, 80, 80, 300], [380, 90, 300, 300]].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
            ))}
            {[[80, 80], [220, 160], [380, 90], [300, 300], [520, 180], [80, 300]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" style={{ animationDelay: `${i * 0.4}s` }} />)}
          </svg>
          {c[2] ? <img className="camp-card c-float a3" src={c[2]} alt="" /> : null}
          {c[1] ? <img className="camp-card c-float a2" src={c[1]} alt="" /> : null}
          <img className="camp-card c-float a1" src={c[0]} alt="" />
          <div className="camp-typing"><span>&gt; <span className="ar-only">اكتب سؤالك…</span><span className="en-only">Ask anything…</span></span><i /></div>
        </>
      ) : (
        <>
          {c.slice(0, 6).map((s, i) => <img key={i} className={`camp-card c-fan f${i}`} src={s} alt="" />)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} className={`camp-confetti q${i}`} />)}
        </>
      )}
    </div>
  );
}
