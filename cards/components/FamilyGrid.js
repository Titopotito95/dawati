"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * One card per brand, in a grid that scrolls down. Tapping a card opens a pop-up with every
 * value of that brand, its price and «شراء». Close with ✕, a tap outside, or Escape.
 * families: [{ key, title, img: {src, photo}, from, count, available, options: [{ id, name, price, inStock, img }] }]
 */
export default function FamilyGrid({ families, initialKey = null }) {
  // ?f=<card> (from an ad's «اطلب» button) opens that card's window straight away.
  const [openKey, setOpenKey] = useState(families.some((f) => f.key === initialKey) ? initialKey : null);
  const fam = families.find((f) => f.key === openKey) || null;
  const close = () => {
    setOpenKey(null);
    if (typeof window !== "undefined" && window.location.search.includes("f=")) window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  };

  useEffect(() => {
    if (!fam) return undefined;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [fam]);

  return (
    <>
      <div className="fam-grid">
        {families.map((f) => (
          <button key={f.key} type="button" className={f.available ? "fam" : "fam fam-out"} onClick={() => setOpenKey(f.key)}>
            <div className="fam-img">
              {f.img ? <img src={f.img.src} alt="" className={f.img.photo ? "fam-photo" : ""} decoding="async" /> : <span className="fam-empty">🎴</span>}
            </div>
            <b className="fam-title">{f.title}</b>
            <span className="fam-meta">
              {!f.available ? "غير متوفر حالياً" : f.from ? <>من <bdi>{f.from}</bdi></> : null}
            </span>
          </button>
        ))}
      </div>

      {fam ? (
        <div className="sheet-backdrop" onClick={() => close()}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={fam.title} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <div className="sheet-img">{fam.img ? <img src={fam.img.src} alt="" /> : null}</div>
              <div className="sheet-title">
                <b>{fam.title}</b>
                <span className="muted small">{fam.count} {fam.count === 1 ? "فئة" : "فئات"}</span>
              </div>
              <button type="button" className="sheet-close" aria-label="إغلاق" onClick={() => close()}>✕</button>
            </div>
            <div className="sheet-list">
              {fam.options.map((o) => (
                <div key={o.id} className={o.inStock ? "opt" : "opt opt-out"}>
                  <div className="opt-img">{o.img ? <img src={o.img.src} alt="" loading="lazy" /> : null}</div>
                  <div className="opt-name">{o.name}</div>
                  <div className="opt-price">{o.price ? <bdi>{o.price}</bdi> : null}</div>
                  {!o.inStock
                    ? <span className="opt-na">غير متوفر</span>
                    : o.priced
                      ? <Link href={`/agent/buy/${o.id}`} className="btn btn-small opt-buy">شراء</Link>
                      : <span className="opt-na">قريباً</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
