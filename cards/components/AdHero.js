"use client";
import { useEffect, useRef, useState } from "react";
import { CampaignScene } from "./Campaigns";

/**
 * The owner's ads at the top of the website, like a games store: one big picture (or video) per ad
 * with a badge, the title, a line, small words, the price of the linked card and an «اطلب» button
 * that opens that card. Under it, one button per ad; the current one fills with a line until the
 * next ad, and ⏸ stops the turning. Pictures stay 7 seconds, a video plays to its end.
 */
export default function AdHero({ ads, children }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [dur, setDur] = useState({});
  const vids = useRef({});
  const many = ads.length > 1;
  const ad = ads[i] || ads[0];
  const next = () => setI((n) => (n + 1) % ads.length);
  const seconds = ad.kind === "video" ? dur[ad.id] || 12 : ad.kind === "scene" ? 6.5 : 7;

  useEffect(() => {
    for (const [id, v] of Object.entries(vids.current)) {
      if (!v) continue;
      if (id === ad.id && !paused) v.play().catch(() => undefined);
      else v.pause();
    }
  }, [i, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const v = vids.current[ad.id];
    if (v) v.currentTime = 0;
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="promo" aria-roledescription="إعلانات">
      <div className="promo-stage">
        {ads.map((a, n) => (
          <div key={a.id} className={`promo-slide${n === i ? " promo-on" : ""}${a.theme ? ` promo-${a.theme}` : ""}`} aria-hidden={n !== i}>
            {a.kind === "scene" ? (
              <CampaignScene theme={a.theme} cards={a.cards} />
            ) : a.kind === "video" ? (
              <video
                ref={(el) => { vids.current[a.id] = el; }}
                src={a.src} muted={muted || n !== i} playsInline autoPlay={n === 0} loop={!many}
                preload={n === 0 ? "auto" : "metadata"}
                onLoadedMetadata={(e) => { const d = e.currentTarget.duration; if (d && isFinite(d)) setDur((m) => ({ ...m, [a.id]: d })); }}
                onEnded={many ? next : undefined}
              />
            ) : (
              <img src={a.src} alt={a.title || ""} loading={n === 0 ? "eager" : "lazy"} />
            )}
          </div>
        ))}
        <div className="promo-shade" />
        <div className="promo-text" key={ad.id}>
          {ad.tag ? <span className="promo-tag"><i />{ad.tag}</span> : null}
          {ad.title ? <h1>{ad.title}</h1> : null}
          {ad.subtitle ? <p>{ad.subtitle}</p> : null}
          {ad.chips.length ? <div className="promo-chips">{ad.chips.map((c) => <span key={c}>{c}</span>)}</div> : null}
          {ad.href || ad.from ? (
            <div className="promo-buy">
              {ad.href ? <a className="btn promo-btn" href={ad.href}>{ad.buttonText || "اطلب الآن"} ←</a> : null}
              {ad.from ? <div className="promo-price"><span>السعر يبدأ من</span><b><bdi>{ad.from}</bdi></b></div> : null}
            </div>
          ) : ad.buttonText ? <a className="btn promo-btn" href="#cards">{ad.buttonText} ←</a> : null}
        </div>
        {ad.kind === "video" ? (
          <button type="button" className="ad-sound" onClick={() => setMuted((m) => !m)} aria-label={muted ? "تشغيل الصوت" : "إيقاف الصوت"}>
            {muted ? "🔇" : "🔊"}
          </button>
        ) : null}
      </div>
      {many ? (
        <div className="promo-tabs">
          {ads.map((a, n) => (
            <button key={a.id} type="button" className={n === i ? "promo-tab promo-tab-on" : "promo-tab"} onClick={() => setI(n)}>
              <span>{a.tabLabel || a.title || `إعلان ${n + 1}`}</span>
              {n === i ? (
                <i key={`${a.id}-${i}`} className="promo-bar"
                  style={{ animationDuration: `${seconds}s`, animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={a.kind === "video" ? undefined : next} />
              ) : null}
            </button>
          ))}
          <button type="button" className="promo-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? "تشغيل" : "إيقاف مؤقت"}>
            {paused ? "▶" : "❚❚"}
          </button>
        </div>
      ) : null}
      {children ? <div className="promo-search">{children}</div> : null}
    </section>
  );
}
