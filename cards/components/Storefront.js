import Link from "next/link";
import { listProducts, listAds } from "@/lib/store";
import { currentAgentId } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { STORE_NAME } from "@/lib/brand";
import { families, FAMILY_TITLE } from "@/lib/families";
import CardImage from "./CardImage";
import SubmitButton from "./SubmitButton";
import MenuCloser from "./MenuCloser";
import FamilyGrid from "./FamilyGrid";
import AdHero from "./AdHero";
import { agentLogin, agentLogout } from "@/app/agent/actions";
import PasswordInput from "./PasswordInput";

/** Arabic-friendly match: أ/إ/آ→ا, ة→ه, ى→ي, no diacritics, any case. */
function norm(t) {
  return String(t || "")
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/\s+/g, " ").trim();
}


/** Three cards of different companies for the picture at the top. */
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

/** Groups the cards by brand (a card the owner added by hand is its own group), in list order. */

/**
 * The public website: a simple header (store name, 👤 agent login), the picture at the top,
 * a search bar, then one card per brand; tapping one shows its values and prices.
 * Only agents the owner created can log in. Nothing about any agent is shown here.
 */
export default async function Storefront({ searchParams, base = "/" }) {
  const sp = await searchParams;
  const [all, agentId, adRows] = await Promise.all([listProducts(), currentAgentId(), listAds({ activeOnly: true }).catch(() => [])]);
  const ads = adRows.map((a) => ({ id: a.id, kind: a.kind, src: a.media_key, title: a.title, subtitle: a.subtitle, buttonText: a.button_text }));
  const q = typeof sp?.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const words = norm(q).split(" ").filter(Boolean);
  const products = words.length
    ? all.filter((p) => {
        const hay = norm(`${p.name} ${p.category} ${p.description} ${p.art_brand || ""} ${FAMILY_TITLE[p.art_brand] || ""}`);
        return words.every((w) => hay.includes(w));
      })
    : all;
  const groups = families(products);
  const available = all.filter((p) => p.in_stock).length;
  return (
    <div className="site">
      <MenuCloser />
      <header className="site-nav">
        <Link href={base} className="site-brand">
          <span className="site-logo" aria-hidden="true">🎴</span>
          <span>{STORE_NAME}</span>
        </Link>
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
                <p className="menu-note">الدخول للوكلاء المعتمدين فقط. تحصل على بيانات الدخول من الإدارة.</p>
                <label>اسم الوكيل
                  <input name="username" required autoComplete="username" />
                </label>
                <label>رقم الهاتف
                  <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" dir="ltr" placeholder="09XXXXXXXX" />
                </label>
                <label>الرمز
                  <PasswordInput name="password" required autoComplete="current-password" dir="ltr" />
                </label>
                <SubmitButton className="btn btn-block" pendingText="جارٍ الدخول…">دخول</SubmitButton>
              </form>
            )}
          </div>
        </details>
      </header>

      {q ? null : ads.length ? (
        <AdHero ads={ads}>
        <form className="site-search" action={`${base}#cards`} role="search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input name="q" type="search" defaultValue={q} placeholder="ابحث عن كرت: ليبيانا، ببجي، بلايستيشن…" aria-label="بحث" />
          <button className="btn btn-small" type="submit">بحث</button>
        </form>
        </AdHero>
      ) : (
        <section className="hero">
          <div className="hero-text">
            <span className="hero-tag">🇱🇾 ليبيا</span>
            <h1>كل كروت الشحن والألعاب <span>في مكان واحد</span></h1>
            <p>
              ليبيانا، المدار، LTT، beIN، شاهد، ببجي، بلايستيشن، جوجل بلاي وأكثر.
              {" "}{available} كرت متوفر الآن، والكود يصلك بسرعة.
            </p>
          </div>
          <div className="hero-cards" aria-hidden="true">
            {heroCards(all).map((p, i) => (
              <div key={p.id} className={`hero-card hero-card-${i}`}><CardImage product={p} eager /></div>
            ))}
          </div>
        </section>
      )}

      <section id="cards" className="site-cards">
        {q || !ads.length ? (
          <form className="site-search" action={`${base}#cards`} role="search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input name="q" type="search" defaultValue={q} placeholder="ابحث عن كرت: ليبيانا، ببجي، بلايستيشن…" aria-label="بحث" />
          <button className="btn btn-small" type="submit">بحث</button>
        </form>
        ) : null}
        {q ? (
          <div className="search-head">
            <h2>نتائج البحث عن «{q}»</h2>
            <Link href={base} className="link-small">✕ مسح البحث</Link>
          </div>
        ) : null}
        {groups.length === 0 ? (
          <div className="empty">{q ? `لا يوجد كرت باسم «${q}». جرّب كلمة أخرى.` : "لا توجد كروت حالياً"}</div>
        ) : (
          <FamilyGrid families={groups} />
        )}
      </section>

      <footer className="site-foot">
        <span>© {new Date().getFullYear()} {STORE_NAME} — ليبيا</span>
      </footer>
    </div>
  );
}
