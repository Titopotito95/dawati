"use client";
import { useEffect, useRef, useState } from "react";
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
  const { quickSave, toggleStock, toggleProduct, removeProduct, removeFamily, familyStock, familyActive, saveOrder } = actions;
  const ids = (f) => f.options.map((o) => <input key={o.id} type="hidden" name="ids" value={o.id} />);

  // «تحديد»: pick several companies, then delete / hide / «غير متوفر» them together.
  // «ترتيب»: move companies earlier or later, then save the order (the website uses it too).
  const [mode, setMode] = useState(null);
  const [picked, setPicked] = useState(() => new Set());
  const [order, setOrder] = useState(() => families.map((f) => f.key));
  useEffect(() => { setOrder(families.map((f) => f.key)); setPicked(new Set()); setMode(null); }, [families]);
  const byKey = new Map(families.map((f) => [f.key, f]));
  const shown = mode === "order" ? order.map((k) => byKey.get(k)).filter(Boolean) : families;
  const pickedFams = families.filter((f) => picked.has(f.key));
  const pickedCount = pickedFams.reduce((n, f) => n + f.count, 0);
  const pickedIds = () => pickedFams.flatMap((f) => f.options.map((o) => <input key={o.id} type="hidden" name="ids" value={o.id} />));
  const togglePick = (k) => setPicked((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  // Drag to reorder, like arranging apps on a phone: hold a card (or press it with the mouse),
  // then drag it; the others make room as it passes over them.
  const [dragKey, setDragKey] = useState(null);
  const drag = useRef(null);
  const moveBefore = (k, target) => setOrder((o) => {
    const i = o.indexOf(k); const j = o.indexOf(target);
    if (i < 0 || j < 0 || i === j) return o;
    const n = o.slice(); n.splice(i, 1); n.splice(j, 0, k); return n;
  });
  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    clearTimeout(d.timer);
    if (d.ghost) d.ghost.remove();
    drag.current = null;
    setDragKey(null);
  };
  const activate = () => {
    const d = drag.current;
    if (!d || d.active) return;
    const r = d.el.getBoundingClientRect();
    const g = d.el.cloneNode(true);
    g.classList.add("fam-ghost");
    Object.assign(g.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
    document.body.appendChild(g);
    d.ghost = g; d.dx = d.x - r.left; d.dy = d.y - r.top; d.active = true;
    setDragKey(d.key);
    if (navigator.vibrate) navigator.vibrate(15);
  };
  const dragMove = (x, y) => {
    const d = drag.current;
    if (!d) return false;
    if (!d.active) {
      if (Math.hypot(x - d.x, y - d.y) > 8) {
        if (d.mouse) activate(); else { endDrag(); return false; } // a finger that moves first is scrolling
      } else return false;
    }
    d.ghost.style.left = `${x - d.dx}px`;
    d.ghost.style.top = `${y - d.dy}px`;
    const under = document.elementFromPoint(x, y)?.closest?.("[data-fam-key]");
    const target = under?.getAttribute("data-fam-key");
    if (target && target !== d.key) moveBefore(d.key, target);
    if (y < 90) window.scrollBy(0, -14); else if (y > window.innerHeight - 90) window.scrollBy(0, 14);
    return true;
  };
  const startDrag = (e, k, x, y, mouse) => {
    if (mode !== "order") return;
    drag.current = { key: k, el: e.currentTarget, x, y, mouse, active: false };
    if (!mouse) drag.current.timer = setTimeout(activate, 260);
  };
  useEffect(() => {
    if (mode !== "order") return undefined;
    const tm = (e) => { const t = e.touches[0]; if (t && dragMove(t.clientX, t.clientY)) e.preventDefault(); };
    const mm = (e) => { if (drag.current?.mouse) dragMove(e.clientX, e.clientY); };
    const up = () => endDrag();
    document.addEventListener("touchmove", tm, { passive: false });
    document.addEventListener("touchend", up);
    document.addEventListener("touchcancel", up);
    document.addEventListener("mousemove", mm);
    document.addEventListener("mouseup", up);
    return () => {
      document.removeEventListener("touchmove", tm);
      document.removeEventListener("touchend", up);
      document.removeEventListener("touchcancel", up);
      document.removeEventListener("mousemove", mm);
      document.removeEventListener("mouseup", up);
      endDrag();
    };
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const changed = order.some((k, i) => k !== families[i]?.key);
  const groupsJson = () => JSON.stringify(order.map((k) => (byKey.get(k)?.options || []).map((o) => o.id)));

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
      <div className="fam-tools">
        {mode === null ? (
          <>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setMode("select")}>☑ تحديد</button>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setMode("order")}>↕ ترتيب الكروت</button>
          </>
        ) : mode === "select" ? (
          <>
            <b className="fam-tools-title">{picked.size ? `تم تحديد ${picked.size} (${pickedCount} كرت)` : "اضغط على الكروت لتحديدها"}</b>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setPicked(picked.size === families.length ? new Set() : new Set(families.map((f) => f.key)))}>
              {picked.size === families.length ? "إلغاء تحديد الكل" : "تحديد الكل"}
            </button>
            {picked.size ? (
              <>
                <form action={familyStock}>{pickedIds()}<input type="hidden" name="inStock" value="0" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">⛔ غير متوفر</SubmitButton></form>
                <form action={familyStock}>{pickedIds()}<input type="hidden" name="inStock" value="1" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">✅ متوفر</SubmitButton></form>
                <form action={familyActive}>{pickedIds()}<input type="hidden" name="active" value="0" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">🙈 إخفاء</SubmitButton></form>
                <form action={familyActive}>{pickedIds()}<input type="hidden" name="active" value="1" />
                  <SubmitButton className="btn btn-small btn-ghost" pendingText="…">👁 إظهار</SubmitButton></form>
                <form action={removeFamily}>{pickedIds()}
                  <SubmitButton className="btn btn-small btn-danger" pendingText="…" confirm={`حذف ${pickedCount} كرت (${picked.size} شركة)؟ تستطيع استرجاعها خلال 10 دقائق.`}>🗑 حذف المحدد</SubmitButton></form>
              </>
            ) : null}
            <button type="button" className="btn btn-small btn-ghost" onClick={() => { setMode(null); setPicked(new Set()); }}>✕ إلغاء</button>
          </>
        ) : (
          <>
            <b className="fam-tools-title">اضغط على الكرت قليلاً ثم اسحبه إلى مكانه، وبعدها اضغط «حفظ الترتيب»</b>
            <form action={saveOrder}>
              <input type="hidden" name="groups" value={groupsJson()} />
              <SubmitButton className="btn btn-small" pendingText="…" disabled={!changed}>💾 حفظ الترتيب</SubmitButton>
            </form>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => { setMode(null); setOrder(families.map((f) => f.key)); }}>✕ إلغاء</button>
          </>
        )}
      </div>

      <div className={`fam-grid${mode ? ` fam-grid-${mode}` : ""}`}>
        {shown.map((f, idx) => (
          <div key={f.key} data-fam-key={f.key} className={`fam-cell${dragKey === f.key ? " fam-dragging" : ""}`}
            onTouchStart={(e) => { const t = e.touches[0]; startDrag(e, f.key, t.clientX, t.clientY, false); }}
            onMouseDown={(e) => { if (e.button === 0) startDrag(e, f.key, e.clientX, e.clientY, true); }}
            onContextMenu={(e) => { if (mode === "order") e.preventDefault(); }}>
          <button type="button"
            className={`fam${f.available ? "" : " fam-out"}${f.hidden ? " fam-hidden" : ""}${picked.has(f.key) ? " fam-picked" : ""}`}
            aria-pressed={mode === "select" ? picked.has(f.key) : undefined}
            onClick={() => (mode === "select" ? togglePick(f.key) : mode === "order" ? null : setKey(f.key))}>
            {mode === "select" ? <span className="fam-check" aria-hidden="true">{picked.has(f.key) ? "✓" : ""}</span> : null}
            {mode === "order" ? <span className="fam-pos" aria-hidden="true">{idx + 1}</span> : null}
            <div className="fam-img">
              {f.img ? <img src={f.img.src} alt="" draggable={false} className={f.img.photo ? "fam-photo" : ""} decoding="async" loading="lazy" /> : <span className="fam-empty">🎴</span>}
            </div>
            <b className="fam-title">{f.title}</b>
            <span className="fam-meta">
              {f.count} {f.count === 1 ? "فئة" : "فئات"}{f.hidden ? " · مخفي" : !f.available ? " · غير متوفر" : ""}
            </span>
          </button>
          </div>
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
                        <input name="price" defaultValue={o.priceInput} inputMode="decimal" dir="ltr" placeholder="بدون سعر" />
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
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
