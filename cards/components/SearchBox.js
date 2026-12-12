"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/** Arabic-friendly match: أ/إ/آ→ا, ة→ه, ى→ي, no diacritics, any case. */
function norm(t) {
  return String(t || "")
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/\s+/g, " ").trim();
}

/**
 * The search bar above the cards. From the first letter it lists the matching cards under the box,
 * and the list narrows with every letter. Tapping one opens that card's window; Enter shows all results.
 * items: [{ key, title, img, from, available, hay }]
 */
export default function SearchBox({ items, base, q = "", labels }) {
  const [text, setText] = useState(q);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const box = useRef(null);
  const list = useMemo(() => items.map((it) => ({ ...it, n: norm(it.hay), t: norm(it.title) })), [items]);
  const words = norm(text).split(" ").filter(Boolean);
  const found = words.length
    ? list
        .filter((it) => words.every((w) => it.n.includes(w)))
        .sort((a, b) => Number(b.t.startsWith(words[0])) - Number(a.t.startsWith(words[0])) || Number(b.available) - Number(a.available))
        .slice(0, 8)
    : [];

  useEffect(() => {
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const choose = (it) => {
    setOpen(false);
    setText(it.title);
    // the grid opens the card's window; a card hidden by an earlier search opens through the address
    const ev = new CustomEvent("open-family", { detail: it.key, cancelable: true });
    if (window.dispatchEvent(ev)) window.location.href = `${base}?f=${encodeURIComponent(it.key)}#cards`;
  };

  const onKey = (e) => {
    if (!open || !found.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => (h + 1) % found.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => (h <= 0 ? found.length - 1 : h - 1)); }
    else if (e.key === "Enter" && hi >= 0) { e.preventDefault(); choose(found[hi]); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="search-wrap" ref={box}>
      <form className="site-search" action={`${base}#cards`} role="search" autoComplete="off">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <input
          name="q" type="search" value={text} placeholder={labels.searchPh} aria-label={labels.search}
          role="combobox" aria-expanded={open && words.length > 0} aria-controls="search-suggest" aria-autocomplete="list"
          onChange={(e) => { setText(e.target.value); setOpen(true); setHi(-1); }}
          onFocus={() => setOpen(true)} onKeyDown={onKey}
        />
        <button className="btn btn-small" type="submit">{labels.search}</button>
      </form>
      {open && words.length ? (
        <ul className="suggest" id="search-suggest" role="listbox">
          {found.length ? found.map((it, n) => (
            <li key={it.key} role="option" aria-selected={n === hi}>
              <button type="button" className={n === hi ? "suggest-item suggest-hi" : "suggest-item"} onMouseEnter={() => setHi(n)} onClick={() => choose(it)}>
                <span className="suggest-img">{it.img ? <img src={it.img} alt="" /> : "🎴"}</span>
                <span className="suggest-title">{it.title}</span>
                <span className="suggest-meta">{!it.available ? labels.unavailable : it.from ? <>{labels.from} <bdi>{it.from}</bdi></> : null}</span>
              </button>
            </li>
          )) : <li className="suggest-none">{labels.noSuggest}</li>}
        </ul>
      ) : null}
    </div>
  );
}
