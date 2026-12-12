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
import { CAMPAIGNS, CAMPAIGNS_EN } from "./Campaigns";
import SearchBox from "./SearchBox";
import { setLang } from "@/app/lang/actions";
import { getLang } from "@/lib/lang";
import { T, EN_TITLE, enOptionName } from "@/lib/i18n";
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
  const [all, agentId, adRows, lang] = await Promise.all([listProducts(), currentAgentId(), listAds({ activeOnly: true }).catch(() => []), getLang()]);
  const en = lang === "en";
  const t = T[lang];
  const storeName = en && STORE_NAME === "متجر الكروت" ? t.store : STORE_NAME;
  // English: company names and card values in English (the cards stay the same)
  const tr = (list) => (en ? list.map((g) => ({
    ...g,
    title: EN_TITLE[g.key] || g.title,
    options: g.options.map((o) => ({ ...o, name: enOptionName(o.name, g.key) })),
  })) : list);
  const allFams = new Map(tr(families(all)).map((g) => [g.key, g]));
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
    const e = en ? CAMPAIGNS_EN[c.id] || {} : {};
    let { family, cards, chips } = c;
    if (en && e.chips) chips = e.chips;
    if (c.pick) {
      const have = c.pick.map((k) => allFams.get(k)).filter((g) => g && g.available).slice(0, c.max || 2);
      if (!have.length) continue;
      family = have[0].key; cards = have.map((g) => g.key); chips = have.map((g) => g.title);
      const cheapest = have.filter((g) => g.minPrice != null).sort((a, b) => a.minPrice - b.minPrice)[0];
      if (cheapest) family = cheapest.key;
    }
    const fam = family ? allFams.get(family) : null;
    if (family && (!fam || !fam.available)) continue;
    ads.push({
      id: c.id, kind: "scene", theme: c.theme, cards, title: e.title || c.title, subtitle: e.sub || c.sub, tag: e.tag || c.tag, tabLabel: e.tab || c.tab,
      chips, buttonText: family ? t.orderNow : t.browse,
      from: fam?.from || "", href: fam ? `${base}?f=${encodeURIComponent(fam.key)}#cards` : `${base}#cards`,
    });
  }
  const q = typeof sp?.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const words = norm(q).split(" ").filter(Boolean);
  const products = words.length
    ? all.filter((p) => {
        const hay = norm(`${p.name} ${p.category} ${p.description} ${p.art_brand || ""} ${FAMILY_TITLE[p.art_brand] || ""} ${EN_TITLE[p.art_brand] || ""}`);
        return words.every((w) => hay.includes(w));
      })
    : all;
  const groups = tr(families(products));
  // what the search box suggests while typing: every card company, in both languages
  const suggest = [...allFams.values()].map((g) => ({
    key: g.key, title: g.title, img: g.img?.src || "", from: g.from, available: g.available,
    hay: `${g.title} ${FAMILY_TITLE[g.key] || ""} ${EN_TITLE[g.key] || ""} ${g.key} ${g.options.map((o) => o.name).join(" ")}`,
  }));
  const gridLabels = { from: t.from, unavailable: t.unavailable, unavailableNow: t.unavailableNow, buy: t.buy, soon: t.soon, close: t.close, one: t.value(1), many: t.value(2) };
  const searchLabels = { search: t.search, searchPh: t.searchPh, noSuggest: t.noSuggest, unavailable: t.unavailable, from: t.from };
  const adLabels = { orderNow: t.orderNow, priceFrom: t.priceFrom, ads: t.ads, play: t.play, pause: t.pause, sound: t.sound, mute: t.mute };
  const back = `${base}${q ? `?q=${encodeURIComponent(q)}` : ""}`;
  const available = all.filter((p) => p.in_stock).length;
  return (
    <div className="site" lang={lang} dir={en ? "ltr" : "rtl"}>
      <MenuCloser />
      <header className="site-nav site-nav-3">
        <details className="menu settings">
          <summary aria-label={t.settings} className="icon-btn">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="5" r="1.9" fill="currentColor" /><circle cx="12" cy="12" r="1.9" fill="currentColor" /><circle cx="12" cy="19" r="1.9" fill="currentColor" /></svg>
          </summary>
          <div className="menu-panel">
            <div className="menu-login">
              <b className="menu-title">⚙️ {t.settings}</b>
              <div className="set-row"><span className="set-label">{t.country}</span><span className="set-value">🇱🇾 {t.libya} <i className="set-check">✓</i></span></div>
              <div className="set-row"><span className="set-label">{t.currency}</span><span className="set-value">{t.dollar}</span></div>
              <div className="set-row">
                <span className="set-label">{t.language}</span>
                <form action={setLang} className="lang-switch">
                  <input type="hidden" name="back" value={back} />
                  <button type="submit" name="lang" value="en" className={en ? "lang-on" : ""} aria-pressed={en}>EN</button>
                  <button type="submit" name="lang" value="ar" className={en ? "" : "lang-on"} aria-pressed={!en}>ع</button>
                </form>
              </div>
              <a href={`${base}#cards`} className="menu-item">🎴 {t.allCards}</a>
              {agentId ? <Link href="/agent/orders" className="menu-item">👤 {t.myPanel}</Link> : null}
            </div>
          </div>
        </details>
        <Link href={base} className="site-brand">
          <span className="site-logo" aria-hidden="true">🎴</span>
          <span>{storeName}</span>
        </Link>
        <details className="menu account">
          <summary aria-label={agentId ? t.myPanel : t.agentLogin} className={agentId ? "icon-btn icon-on" : "icon-btn"}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </summary>
          <div className="menu-panel">
            {agentId ? (
              <div className="menu-login">
                <b className="menu-title">👤 {t.myPanel}</b>
                <Link href="/agent/orders" className="menu-item menu-main">{t.myPanel}</Link>
                <Link href="/agent/orders" className="menu-item">📦 {t.myOrders}</Link>
                <Link href="/agent/wallet" className="menu-item">💳 {t.myWallet}</Link>
                <form action={agentLogout}>
                  <button type="submit" className="btn btn-small btn-ghost btn-block">{t.logout}</button>
                </form>
              </div>
            ) : (
              <form action={agentLogin} className="menu-login form">
                <b className="menu-title">🔐 {t.agentLogin}</b>
                <p className="menu-note">{t.agentNote}</p>
                <label>{t.agentName}
                  <input name="username" required autoComplete="username" />
                </label>
                <label>{t.phone}
                  <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" dir="ltr" placeholder="09XXXXXXXX" />
                </label>
                <label>{t.code}
                  <PasswordInput name="password" required autoComplete="current-password" dir="ltr" />
                </label>
                <SubmitButton className="btn btn-block" pendingText={t.loggingIn}>{t.login}</SubmitButton>
              </form>
            )}
          </div>
        </details>
      </header>

      {q ? null : ads.length ? <AdHero ads={ads} labels={adLabels} /> : (
        <HeroAurora available={available} text={{ store: storeName, tag: t.heroTag(available), title: t.heroTitle, title2: t.heroTitle2, sub: t.heroSub }} />
      )}

      <section id="cards" className="site-cards">
        {/* the search sits outside the ad box, right above the cards */}
        <SearchBox items={suggest} base={base} q={q} labels={searchLabels} />
        {q ? (
          <div className="search-head">
            <h2>{t.resultsFor(q)}</h2>
            <Link href={base} className="link-small">{t.clear}</Link>
          </div>
        ) : null}
        {groups.length === 0 ? (
          <div className="empty">{q ? t.noMatch(q) : t.noCards}</div>
        ) : (
          <FamilyGrid families={groups} initialKey={openKey} labels={gridLabels} />
        )}
      </section>

      <footer className="site-foot">
        <span>© {new Date().getFullYear()} {storeName} — {t.libya}</span>
      </footer>
    </div>
  );
}
