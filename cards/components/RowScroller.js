"use client";
import { useRef } from "react";

/** A row of cards that swipes sideways, with ‹ › buttons that glide one screen at a time. */
export default function RowScroller({ children }) {
  const ref = useRef(null);
  const go = (dir) => {
    const el = ref.current;
    if (!el) return;
    // RTL: "next" cards are to the left (negative scrollLeft)
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="row-wrap">
      <button type="button" className="row-arrow row-prev" aria-label="السابق" onClick={() => go(1)}>›</button>
      <div ref={ref} className="row-track">{children}</div>
      <button type="button" className="row-arrow row-next" aria-label="التالي" onClick={() => go(-1)}>‹</button>
    </div>
  );
}
