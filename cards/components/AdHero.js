"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The big banner at the top of the website: the owner's ads (videos or pictures) one after the
 * other, with the title, a button down to the cards, and the search bar on top of it.
 * Videos play by themselves without sound; the 🔇 button turns the sound on.
 */
export default function AdHero({ ads, children }) {
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(true);
  const vids = useRef({});
  const ad = ads[i] || ads[0];
  const many = ads.length > 1;
  const next = () => setI((n) => (n + 1) % ads.length);

  // Pictures stay 6 seconds; a video plays to its end (or loops when it is the only ad).
  useEffect(() => {
    if (!many || ad.kind !== "image") return undefined;
    const t = setTimeout(next, 6000);
    return () => clearTimeout(t);
  }, [i, many]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    for (const [id, v] of Object.entries(vids.current)) {
      if (!v) continue;
      if (id === ad.id) {
        v.currentTime = 0;
        v.play().catch(() => undefined);
      } else v.pause();
    }
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="ad-hero" aria-label="إعلانات">
      {ads.map((a, n) => (
        <div key={a.id} className={`ad-slide${n === i ? " ad-slide-on" : ""}`} aria-hidden={n !== i}>
          {a.kind === "video" ? (
            <video
              ref={(el) => { vids.current[a.id] = el; }}
              src={a.src} muted={muted || n !== i} playsInline autoPlay={n === 0} loop={!many}
              preload={n === 0 ? "auto" : "metadata"} onEnded={many ? next : undefined}
            />
          ) : (
            <img src={a.src} alt={a.title || ""} loading={n === 0 ? "eager" : "lazy"} />
          )}
        </div>
      ))}
      <div className="ad-shade" />
      {ad.title || ad.subtitle || ad.buttonText ? (
        <div className="ad-text">
          {ad.title ? <h1>{ad.title}</h1> : null}
          {ad.subtitle ? <p>{ad.subtitle}</p> : null}
          {ad.buttonText ? <a href="#cards" className="btn ad-btn">{ad.buttonText} ←</a> : null}
        </div>
      ) : null}
      {ad.kind === "video" ? (
        <button type="button" className="ad-sound" onClick={() => setMuted((m) => !m)} aria-label={muted ? "تشغيل الصوت" : "إيقاف الصوت"}>
          {muted ? "🔇" : "🔊"}
        </button>
      ) : null}
      {many ? (
        <div className="ad-dots">
          {ads.map((a, n) => (
            <button key={a.id} type="button" className={n === i ? "ad-dot ad-dot-on" : "ad-dot"} aria-label={`إعلان ${n + 1}`} onClick={() => setI(n)} />
          ))}
        </div>
      ) : null}
      {children ? <div className="ad-search">{children}</div> : null}
    </section>
  );
}
