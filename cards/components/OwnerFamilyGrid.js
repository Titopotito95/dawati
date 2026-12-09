"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SubmitButton from "./SubmitButton";

/**
 * The owner's cards: the same one-card-per-company grid as the website. Tapping a card opens a
 * pop-up where each value can be renamed, re-priced, described, marked «غير متوفر», hidden or
 * deleted. After saving, the page comes back with the same pop-up open (?f=<key>).
 */
export default function OwnerFamilyGrid({ families, openKey, actions, currency }) {
  const [key, setKey] = useState(openKey || null);
  const fam = families.find((f) => f.key === key) || null;
  const { quickSave, toggleStock, toggleProduct, removeProduct, removeFamily, familyStock, familyActive } = actions;
  const ids = (f) => f.options.map((o) => <input key={o.id} type="hidden" name="ids" value={o.id} />);

  useEffect(() => {
    if (!fam) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setKey(null); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [fam]);

  const close = () => {
    setKey(null);
    if (typeof window !== "undefined" && window.location.search) window.history.replaceState(null, "", "/owner/cards");
  };

  return (
    <>
      <div className="fam-grid">
        {families.map((f) => (
          <button key={f.key} type="button" className={`fam${f.available ? "" : " fam-out"}${f.hidden ? " fam-hidden" : ""}`} onClick={() => setKey(f.key)}>
            <div className="fam-img">
              {f.img ? <img src={f.img.src} alt="" className={f.img.photo ? "fam-photo" : ""} decoding="async" loading="lazy" /> : <span className="fam-empty">🎴</span>}
            </div>
            <b className="fam-title">{f.title}</b>
            <span className="fam-meta">
              {f.count} {f.count === 1 ? "فئة" : "فئات"}{f.hidden ? " · مخفي" : !f.available ? " · غير متوفر" : ""}
            </span>
          </button>
        ))}
      </div>

      {fam ? (
        <div className="sheet-backdrop" onClick={close}>
          <div className="sheet sheet-owner" role="dialog" aria-modal="true" aria-label={fam.title} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <div className="sheet-img">{fam.img ? <img src={fam.img.src} alt="" /> : null}</div>
              <div className="sheet-title">
                <b>{fam.title}</b>
                <span className="muted small">{fam.count} {fam.count === 1 ? "فئة" : "فئات"} · عدّل ثم اضغط «حفظ»</span>
              </div>
              <button type="button" className="sheet-close" aria-label="إغلاق" onClick={close}>✕</button>
            </div>
            <div className="sheet-list">
              {fam.options.map((o) => (
                <div key={o.id} className={`oopt${o.inStock ? "" : " opt-out"}${o.active ? "" : " oopt-hidden"}`}>
                  <form action={quickSave} className="oopt-form">
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="f" value={fam.key} />
                    <div className="oopt-row">
                      <div className="opt-img">{o.img ? <img src={o.img.src} alt="" loading="lazy" /> : null}</div>
                      <label className="oopt-name">الاسم
                        <input name="name" defaultValue={o.name} required maxLength={80} />
                      </label>
                      <label className="oopt-price">السعر ({currency})
                        <input name="price" defaultValue={o.priceInput} inputMode="decimal" dir="ltr" required />
                      </label>
                    </div>
                    <label className="oopt-desc">الوصف
                      <textarea name="description" defaultValue={o.description} rows={2} maxLength={500} />
                    </label>
                    <div className="oopt-tags">
                      {!o.inStock ? <span className="status status-pending">⛔ غير متوفر</span> : null}
                      {!o.active ? <span className="status status-cancelled">مخفي</span> : null}
                    </div>
                    <SubmitButton className="btn btn-small" pendingText="…">💾 حفظ</SubmitButton>
                  </form>
                  <div className="oopt-actions">
                    <form action={toggleStock}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="f" value={fam.key} />
                      <input type="hidden" name="inStock" value={o.inStock ? "0" : "1"} />
                      <SubmitButton className="btn btn-small btn-ghost" pendingText="…">{o.inStock ? "⛔ غير متوفر" : "✅ متوفر"}</SubmitButton>
                    </form>
                    <form action={toggleProduct}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="f" value={fam.key} />
                      <input type="hidden" name="active" value={o.active ? "0" : "1"} />
                      <SubmitButton className="btn btn-small btn-ghost" pendingText="…">{o.active ? "🙈 إخفاء" : "👁 إظهار"}</SubmitButton>
                    </form>
                    <Link className="btn btn-small btn-ghost" href={`/owner/cards/${o.id}`}>🖼 الصورة والمزيد</Link>
                    <form action={removeProduct}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="f" value={fam.key} />
                      <SubmitButton className="btn btn-small btn-danger" pendingText="…" confirm={`حذف «${o.name}» نهائياً؟`}>🗑 حذف</SubmitButton>
                    </form>
                  </div>
                </div>
              ))}
              <div className="fam-bulk">
                <b className="fam-bulk-title">كل كروت {fam.title} ({fam.count})</b>
                <form action={familyStock}>
                  {ids(fam)}<input type="hidden" name="f" value={fam.key} /><input type="hidden" name="inStock" value="0" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…" confirm={`جعل كل كروت «${fam.title}» غير متوفرة؟`}>⛔ غير متوفر للكل</SubmitButton>
                </form>
                <form action={familyStock}>
                  {ids(fam)}<input type="hidden" name="f" value={fam.key} /><input type="hidden" name="inStock" value="1" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">✅ متوفر للكل</SubmitButton>
                </form>
                <form action={familyActive}>
                  {ids(fam)}<input type="hidden" name="f" value={fam.key} /><input type="hidden" name="active" value="0" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…" confirm={`إخفاء كل كروت «${fam.title}»؟`}>🙈 إخفاء الكل</SubmitButton>
                </form>
                <form action={familyActive}>
                  {ids(fam)}<input type="hidden" name="f" value={fam.key} /><input type="hidden" name="active" value="1" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">👁 إظهار الكل</SubmitButton>
                </form>
                <form action={removeFamily}>
                  {ids(fam)}
                  <SubmitButton className="btn btn-small btn-danger" confirm={`حذف كل كروت «${fam.title}» (${fam.count})؟ تستطيع استرجاعها خلال 10 دقائق.`}>🗑 حذف الكل</SubmitButton>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
