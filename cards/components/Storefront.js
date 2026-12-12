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
import HeroAurora from "./HeroAurora";
import { CAMPAIGNS } from "./Campaigns";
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
  const allFams = new Map(families(all).map((g) => [g.key, g]));
  const ads = adRows.map((a) => {
    const fam = a.family_key ? allFams.get(a.family_key) : null;
    return {
      id: a.id, kind: a.kind, src: a.media_key, title: a.title, subtitle: a.subtitle, buttonText: a.button_text,
      tabLabel: a.tab_label, tag: a.tag, chips: (a.chips || "").split(",").filter(Boolean),
      from: fam?.from || "", href: fam ? `${base}?f=${encodeURIComponent(fam.key)}#cards` : "",
    };
  });
  const openKey = typeof sp?.f === "string" ? sp.f.slice(0, 60) : null;
  // Built-in campaigns for the store's real digital products (after the owner's own ads).
  for (const c of CAMPAIGNS) {
    let { family, cards, chips } = c;
    if (c.pick) {
      const have = c.pick.map((k) => allFams.get(k)).filter((g) => g && g.available).slice(0, 2);
      if (!have.length) continue;
      family = have[0].key; cards = have.map((g) => g.key); chips = have.map((g) => g.title);
    }
    const fam = family ? allFams.get(family) : null;
    if (family && (!fam || !fam.available)) continue;
    ads.push({
      id: c.id, kind: "scene", theme: c.theme, cards, title: c.title, subtitle: c.sub, tag: c.tag, tabLabel: c.tab,
      chips, buttonText: family ? "اطلب الآن" : "تصفح الكروت",
      from: fam?.from || "", href: fam ? `${base}?f=${encodeURIComponent(fam.key)}#cards` : `${base}#cards`,
    });
  }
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
      <header className="site-nav site-nav-3">
        <details className="menu settings">
          <summary aria-label="الإعدادات" className="icon-btn">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="5" r="1.9" fill="currentColor" /><circle cx="12" cy="12" r="1.9" fill="currentColor" /><circle cx="12" cy="19" r="1.9" fill="currentColor" /></svg>
          </summary>
          <div className="menu-panel">
            <div className="menu-login">
              <b className="menu-title">⚙️ الإعدادات</b>
              <div className="set-row"><span className="set-label">الدولة</span><span className="set-value">🇱🇾 ليبيا <i className="set-check">✓</i></span></div>
              <div className="set-row"><span className="set-label">العملة</span><span className="set-value">دولار ($)</span></div>
              <div className="set-row"><span className="set-label">اللغة</span><span className="set-value">العربية</span></div>
              <a href={`${base}#cards`} className="menu-item">🎴 كل الكروت</a>
              {agentId ? <Link href="/agent/orders" className="menu-item">👤 لوحتي</Link> : null}
            </div>
          </div>
        </details>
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

      {q ? null : ads.length ? <AdHero ads={ads} /> : <HeroAurora available={available} />}

      <section id="cards" className="site-cards">
        {/* the search sits outside the ad box, right above the cards */}
        <form className="site-search" action={`${base}#cards`} role="search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input name="q" type="search" defaultValue={q} placeholder="ابحث عن كرت: ليبيانا، ببجي، بلايستيشن…" aria-label="بحث" />
          <button className="btn btn-small" type="submit">بحث</button>
        </form>
        {q ? (
          <div className="search-head">
            <h2>نتائج البحث عن «{q}»</h2>
            <Link href={base} className="link-small">✕ مسح البحث</Link>
          </div>
        ) : null}
        {groups.length === 0 ? (
          <div className="empty">{q ? `لا يوجد كرت باسم «${q}». جرّب كلمة أخرى.` : "لا توجد كروت حالياً"}</div>
        ) : (
          <FamilyGrid families={groups} initialKey={openKey} />
        )}
      </section>

      <footer className="site-foot">
        <span>© {new Date().getFullYear()} {STORE_NAME} — ليبيا</span>
      </footer>
    </div>
  );
}
