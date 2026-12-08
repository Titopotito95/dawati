import Link from "next/link";
import { listProducts } from "@/lib/store";
import { currentAgentId } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { STORE_NAME } from "@/lib/brand";
import CardImage from "./CardImage";
import SubmitButton from "./SubmitButton";
import MenuCloser from "./MenuCloser";
import RowScroller from "./RowScroller";
import { agentLogin, agentLogout } from "@/app/agent/actions";

const ICONS = {
  "شحن رصيد ليبيا": "📱",
  "قنوات الكرة والرياضة": "⚽",
  "ألعاب": "🎮",
  "بلايستيشن وإكس بوكس وستيم": "🕹️",
  "بطاقات متاجر": "🛍️",
  "اشتراكات ومشاهدة": "🎬",
  "تطبيقات وتواصل": "💬",
  "عملات رقمية": "🪙",
};

/** Three cards of different companies for the big picture at the top. */
function heroCards(all) {
  const seen = new Set();
  const out = [];
  for (const p of all) {
    const brand = p.art_brand || p.id;
    if (!p.in_stock || seen.has(brand) || !(p.picture || p.has_image)) continue;
    seen.add(brand);
    out.push(p);
    if (out.length === 3) break;
  }
  return out.reverse();
}

/**
 * The public website: anyone can open it. Cards, pictures and prices, nothing about any agent.
 * The 👤 button (top left) holds the agent login: only agents the owner created can log in.
 * The ☰ menu lists the sections; the search bar filters the cards (?q=).
 * `base` is the path the section links point to.
 */
/** Arabic-friendly match: أ/إ/آ→ا, ة→ه, ى→ي, no diacritics, any case. */
function norm(t) {
  return String(t || "")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/\s+/g, " ").trim();
}

/** Friendly titles for the rows of the home page. */
const SECTION_TITLE = {
  "شحن رصيد ليبيا": "الكروت المحلية — ليبيانا، المدار، LTT",
  "قنوات الكرة والرياضة": "قنوات الرياضة",
  "ألعاب": "كروت الألعاب",
  "بلايستيشن وإكس بوكس وستيم": "بلايستيشن، إكس بوكس وستيم",
  "بطاقات متاجر": "بطاقات الهدايا والمتاجر",
  "اشتراكات ومشاهدة": "اشتراكات المشاهدة",
  "تطبيقات وتواصل": "التطبيقات والتواصل",
  "عملات رقمية": "العملات الرقمية — باينانس USDT",
};

/** Quick searches under the search bar. */
const QUICK = ["ليبيانا", "المدار", "LTT", "beIN", "ببجي", "فري فاير", "باينانس", "بلايستيشن", "إكس بوكس", "ستيم", "جوجل بلاي", "شاهد", "نتفليكس"];

export default async function Storefront({ searchParams, base = "/" }) {
  const sp = await searchParams;
  const [all, agentId] = await Promise.all([listProducts(), currentAgentId()]);
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const cat = typeof sp?.c === "string" && categories.includes(sp.c) ? sp.c : null;
  const q = typeof sp?.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const words = norm(q).split(" ").filter(Boolean);
  const products = all.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (!words.length) return true;
    const hay = norm(`${p.name} ${p.category} ${p.description} ${p.art_brand || ""}`);
    return words.every((w) => hay.includes(w));
  });
  const available = all.filter((p) => p.in_stock).length;
  const href = (c) => (c ? `${base}?c=${encodeURIComponent(c)}#cards` : `${base}#cards`);
  const searching = !!q;
  return (
    <div className="site">
      <MenuCloser />
      <div className="site-strip">
        <span>🇱🇾 كروت الشحن والألعاب في ليبيا</span>
        <span className="hide-sm">⚡ الكود يصلك في لوحتك فور تجهيزه</span>
        <span>{available} كرت متوفر</span>
      </div>
      <header className="site-nav">
        <div className="nav-start">
          <details className="menu">
            <summary aria-label="القائمة">
              <span className="burger" aria-hidden="true"><i /><i /><i /></span>
            </summary>
            <nav className="menu-panel">
              <b className="menu-title menu-pad">الأقسام</b>
              <Link href={href(null)} className="menu-item">🎴 كل الكروت</Link>
              {categories.map((c) => (
                <Link key={c} href={href(c)} className="menu-item">{ICONS[c] || "•"} {c}</Link>
              ))}
            </nav>
          </details>
          <Link href={base} className="site-brand">
            <span className="site-logo" aria-hidden="true">🎴</span>
            <span>{STORE_NAME}</span>
          </Link>
        </div>
        <div className="nav-end">
          <details className="menu account">
            <summary aria-label={agentId ? "حسابي" : "دخول الوكلاء"} className={agentId ? "icon-btn icon-on" : "icon-btn"}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </summary>
            <div className="menu-panel">
              {agentId ? (
                <div className="menu-login">
                  <b className="menu-title">👤 حسابي</b>
                  <Link href="/agent/orders" className="menu-item menu-main">لوحتي</Link>
                  <Link href="/agent/orders" className="menu-item">📦 طلباتي</Link>
                  <Link href="/agent/wallet" className="menu-item">💳 محفظتي</Link>
                  <form action={agentLogout}>
                    <button type="submit" className="btn btn-small btn-ghost btn-block">تسجيل الخروج</button>
                  </form>
                </div>
              ) : (
                <form action={agentLogin} className="menu-login form">
                  <b className="menu-title">🔐 تسجيل دخول الوكلاء</b>
                  <p className="menu-note">الدخول للوكلاء المعتمدين فقط. تحصل على اسم الدخول والرمز من الإدارة.</p>
                  <label>اسم الوكيل
                    <input name="username" required autoComplete="username" />
                  </label>
                  <label>الرمز
                    <input name="password" type="password" required autoComplete="current-password" dir="ltr" />
                  </label>
                  <SubmitButton className="btn btn-block" pendingText="جارٍ الدخول…">دخول</SubmitButton>
                </form>
              )}
            </div>
          </details>
        </div>
      </header>
      <form className="site-search" action={base} role="search">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <input name="q" type="search" defaultValue={q} placeholder="ابحث عن كرت: ليبيانا، ببجي، بلايستيشن…" aria-label="بحث" />
        {cat ? <input type="hidden" name="c" value={cat} /> : null}
        <button className="btn btn-small" type="submit">بحث</button>
      </form>
      <div className="quick">
        {QUICK.map((w) => (
          <Link key={w} href={`${base}?q=${encodeURIComponent(w)}#cards`} className={norm(q) === norm(w) ? "quick-chip quick-on" : "quick-chip"}>{w}</Link>
        ))}
      </div>

      {searching ? null : (<>
      <section className="hero">
        <div className="hero-text">
          <span className="hero-tag">🇱🇾 ليبيا</span>
          <h1>كل كروت الشحن والألعاب <span>في مكان واحد</span></h1>
          <p>
            ليبيانا، المدار، LTT، beIN، شاهد، ببجي، بلايستيشن، جوجل بلاي وأكثر.
            {" "}{available} كرت متوفر الآن، والكود يصلك بسرعة.
          </p>
          <div className="hero-actions">
            <a href="#cards" className="btn">تصفح الكروت</a>
            {agentId ? <Link href="/agent/orders" className="btn btn-ghost">لوحتي</Link> : null}
          </div>
        </div>
        <div className="hero-cards" aria-hidden="true">
          {heroCards(all).map((p, i) => (
            <div key={p.id} className={`hero-card hero-card-${i}`}><CardImage product={p} /></div>
          ))}
        </div>
      </section>

      <section className="features">
        <div className="feature"><b>⚡ سريع</b><span>الكود يصل للوكيل في لوحته فور تجهيزه</span></div>
        <div className="feature"><b>🔒 آمن</b><span>حسابات الوكلاء تنشئها الإدارة فقط</span></div>
        <div className="feature"><b>💳 محفظة</b><span>رصيد الوكيل يُخصم تلقائياً عند الشراء</span></div>
      </section>
      </>)}

      <section id="cards" className="site-cards">
        {searching ? (
          <div className="search-head">
            <h2>نتائج البحث عن «{q}»</h2>
            <span className="muted">{products.length ? `${products.length} كرت` : ""}</span>
            <Link href={base} className="link-small">✕ مسح البحث</Link>
          </div>
        ) : <h2>الكروت والأسعار</h2>}
        {categories.length > 1 ? (
          <div className="chips">
            <Link href={href(null)} className={!cat ? "chip chip-on" : "chip"}>الكل</Link>
            {categories.map((c) => (
              <Link key={c} href={href(c)} className={cat === c ? "chip chip-on" : "chip"}>{ICONS[c] || ""} {c}</Link>
            ))}
          </div>
        ) : null}
        {!searching && !cat && products.length ? (
          <div className="rows">
            {categories.map((c) => {
              const items = products.filter((p) => p.category === c);
              if (!items.length) return null;
              return (
                <section key={c} className="row-sec">
                  <div className="row-head">
                    <span className="row-icon" aria-hidden="true">{ICONS[c] || "🎴"}</span>
                    <div className="row-title">
                      <h3>{SECTION_TITLE[c] || c}</h3>
                      <span className="muted small">{items.length} كرت</span>
                    </div>
                    <Link href={href(c)} className="row-all">عرض الكل ←</Link>
                  </div>
                  <RowScroller>
                    {items.map((p) => (
                      <Link key={p.id} href={`/agent/buy/${p.id}`} className={p.in_stock ? "mini" : "mini mini-out"}>
                        <div className="mini-img"><CardImage product={p} /></div>
                        <b className="mini-name">{p.name}</b>
                        <div className="mini-foot">
                          <span className="mini-price">{formatMoney(p.price)}</span>
                          {p.in_stock ? <span className="mini-buy">شراء</span> : <span className="mini-na">غير متوفر</span>}
                        </div>
                      </Link>
                    ))}
                  </RowScroller>
                </section>
              );
            })}
          </div>
        ) : products.length === 0 ? (
          <div className="empty">{searching ? `لا يوجد كرت باسم «${q}». جرّب كلمة أخرى.` : "لا توجد كروت حالياً"}</div>
        ) : (
          <div className="grid">
            {products.map((p) => (
              <Link key={p.id} href={`/agent/buy/${p.id}`} className={p.in_stock ? "card card-link" : "card card-link card-out"}>
                <CardImage product={p} />
                <div className="card-body">
                  {p.category ? <span className="cat">{p.category}</span> : null}
                  <h3>{p.name}</h3>
                  {p.description ? <p className="muted small clamp">{p.description}</p> : null}
                  <div className="card-foot">
                    <div className="price">{formatMoney(p.price)}</div>
                    {p.in_stock ? <span className="btn btn-small">شراء</span> : <span className="status status-pending">غير متوفر</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="site-foot">
        <span>© {new Date().getFullYear()} {STORE_NAME} — ليبيا</span>
        <span className="muted small">للشراء: سجّل الدخول بحساب الوكيل الذي أعطتك إياه الإدارة.</span>
      </footer>
    </div>
  );
}
