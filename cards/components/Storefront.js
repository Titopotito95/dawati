import Link from "next/link";
import { listProducts } from "@/lib/store";
import { currentAgentId } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { STORE_NAME } from "@/lib/brand";
import CardImage from "./CardImage";
import SubmitButton from "./SubmitButton";
import { agentLogin, agentLogout } from "@/app/agent/actions";

const ICONS = {
  "شحن رصيد ليبيا": "📱",
  "قنوات الكرة والرياضة": "⚽",
  "ألعاب": "🎮",
  "بلايستيشن وإكس بوكس وستيم": "🕹️",
  "بطاقات متاجر": "🛍️",
  "اشتراكات ومشاهدة": "🎬",
  "تطبيقات وتواصل": "💬",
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
 * The ☰ menu (top left) holds «دخول الوكلاء»: only agents the owner created can log in.
 * `base` is the path the section links point to.
 */
export default async function Storefront({ searchParams, base = "/" }) {
  const sp = await searchParams;
  const [all, agentId] = await Promise.all([listProducts(), currentAgentId()]);
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const cat = typeof sp?.c === "string" && categories.includes(sp.c) ? sp.c : null;
  const products = cat ? all.filter((p) => p.category === cat) : all;
  const available = all.filter((p) => p.in_stock).length;
  const href = (c) => (c ? `${base}?c=${encodeURIComponent(c)}#cards` : `${base}#cards`);
  return (
    <div className="site">
      <header className="site-nav">
        <Link href={base} className="site-brand">
          <span className="site-logo" aria-hidden="true">🎴</span>
          <span>{STORE_NAME}</span>
        </Link>
        <details className="menu">
          <summary aria-label="القائمة">
            <span className="burger" aria-hidden="true"><i /><i /><i /></span>
          </summary>
          <nav className="menu-panel">
            {agentId ? (
              <div className="menu-login">
                <Link href="/agent/orders" className="menu-item menu-main">👤 لوحتي</Link>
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
            <div className="menu-sep" />
            <Link href={href(null)} className="menu-item">🎴 كل الكروت</Link>
            {categories.map((c) => (
              <Link key={c} href={href(c)} className="menu-item">{ICONS[c] || "•"} {c}</Link>
            ))}
          </nav>
        </details>
      </header>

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
            {agentId
              ? <Link href="/agent/orders" className="btn btn-ghost">لوحتي</Link>
              : <Link href="/agent/login" className="btn btn-ghost">دخول الوكلاء</Link>}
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

      <section id="cards" className="site-cards">
        <h2>الكروت والأسعار</h2>
        {categories.length > 1 ? (
          <div className="chips">
            <Link href={href(null)} className={!cat ? "chip chip-on" : "chip"}>الكل</Link>
            {categories.map((c) => (
              <Link key={c} href={href(c)} className={cat === c ? "chip chip-on" : "chip"}>{ICONS[c] || ""} {c}</Link>
            ))}
          </div>
        ) : null}
        {products.length === 0 ? <div className="empty">لا توجد كروت حالياً</div> : (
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
