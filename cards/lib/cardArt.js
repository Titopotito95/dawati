import { BRANDS } from "./catalog.js";

/**
 * Draws a gift-card style picture (SVG, 640×400) in the brand's colours with the brand name
 * written as text and the card's value. These are our own drawings, not the brands' logos:
 * upload the official picture with «تعديل» if you prefer.
 */

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/**
 * Gift-card pack (portrait card with a hanger hole, a coin in the middle, the brand name and a
 * value pill), standing on a flat two-tone background. No shadows.
 */
function packSvg(b, label, unit) {
  const a = b.accent;
  const stripes = [0, 1, 2, 3, 4, 5, 6]
    .map((i) => `<path d="M${120 + i * 46} 40 L${-80 + i * 46} 360" stroke="#ffffff" stroke-opacity="${i % 2 ? 0.035 : 0.06}" stroke-width="18"/>`)
    .join("");
  const len = String(label).length;
  const pillW = 150 + Math.max(0, len - 2) * 18;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs>
  <clipPath id="pk"><rect x="200" y="22" width="240" height="356" rx="26"/></clipPath>
  <linearGradient id="coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d47"/><stop offset="1" stop-color="#17191f"/></linearGradient>
</defs>
<rect width="640" height="400" fill="#2b2a4a"/>
<path d="M0 250 C 150 150, 260 330, 420 260 S 600 120, 640 170 L640 400 L0 400 Z" fill="#f3f1ea"/>
<g clip-path="url(#pk)">
  <rect x="200" y="22" width="240" height="356" fill="#08090b"/>
  ${stripes}
</g>
<rect x="200" y="22" width="240" height="356" rx="26" fill="none" stroke="#2c2f36" stroke-width="2"/>
<rect x="282" y="42" width="76" height="16" rx="8" fill="#2b2a4a"/>
<circle cx="320" cy="150" r="64" fill="url(#coin)" stroke="#4a4d57" stroke-width="5"/>
<circle cx="320" cy="150" r="52" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>
<g transform="translate(320 150) rotate(45)" fill="${a}">
  <rect x="-9" y="-9" width="18" height="18"/>
  <rect x="-33" y="-9" width="14" height="18" transform="rotate(0)"/>
  <rect x="19" y="-9" width="14" height="18"/>
  <rect x="-9" y="-33" width="18" height="14"/>
  <rect x="-9" y="19" width="18" height="14"/>
</g>
<g transform="translate(232 262)" fill="${a}">
  <path d="M0 -10 L10 0 L0 10 L-10 0 Z"/>
</g>
<text x="250" y="274" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="800" font-size="34" letter-spacing="3" fill="${a}">${esc(b.word)}</text>
<rect x="${320 - pillW / 2}" y="300" width="${pillW}" height="50" rx="16" fill="#e6ead2"/>
<text x="320" y="336" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="900" font-size="30"><tspan fill="#5d6a45">${esc(label)}</tspan><tspan fill="#0b0b0b"> ${esc(unit)}</tspan></text>
</svg>`;
}

export function cardSvg(brandKey, label, unit) {
  const b = BRANDS[brandKey] || { word: brandKey, ar: "", c1: "#1e293b", c2: "#334155", accent: "#f5b301", ink: "#ffffff" };
  if (b.pack) return packSvg(b, label, unit);
  const light = b.ink !== "#ffffff";
  const wordSize = b.word.length > 14 ? 38 : b.word.length > 11 ? 44 : b.word.length > 8 ? 50 : 58;
  const labelSize = String(label).length > 4 ? 96 : 120;
  const stripes = (b.stripes || [])
    .map((c, i, a) => `<rect x="${44 + (i * 552) / a.length}" y="356" width="${552 / a.length}" height="8" fill="${c}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${b.c1}"/><stop offset="1" stop-color="${b.c2}"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.85" cy="0.1" r="0.8">
    <stop offset="0" stop-color="${b.accent}" stop-opacity="0.45"/><stop offset="1" stop-color="${b.accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7e3a1"/><stop offset="0.5" stop-color="#d4a843"/><stop offset="1" stop-color="#f3d27a"/>
  </linearGradient>
  <clipPath id="r"><rect width="640" height="400" rx="30"/></clipPath>
</defs>
<g clip-path="url(#r)">
  <rect width="640" height="400" fill="url(#bg)"/>
  <rect width="640" height="400" fill="url(#glow)"/>
  <circle cx="560" cy="360" r="190" fill="none" stroke="${b.accent}" stroke-opacity="0.18" stroke-width="34"/>
  <circle cx="560" cy="360" r="110" fill="none" stroke="${b.accent}" stroke-opacity="0.12" stroke-width="18"/>
  <path d="M-40 300 L260 -40" stroke="${light ? "#000" : "#fff"}" stroke-opacity="0.05" stroke-width="70"/>
  <text x="44" y="${44 + wordSize}" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="800" font-size="${wordSize}" letter-spacing="1" fill="${b.ink}">${esc(b.word)}</text>
  <rect x="44" y="${70 + wordSize}" width="64" height="6" rx="3" fill="${b.accent}"/>
  <text x="44" y="${118 + wordSize}" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-weight="700" font-size="30" fill="${b.ink}" fill-opacity="0.85">${esc(b.ar)}</text>
  <rect x="520" y="44" width="76" height="56" rx="10" fill="url(#chip)"/>
  <path d="M520 72 H596 M545 44 V100 M571 44 V100" stroke="#a87f24" stroke-opacity="0.6" stroke-width="2"/>
  <text x="44" y="335" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="900" font-size="${labelSize}" fill="${b.ink}">${esc(label)}</text>
  <text x="596" y="335" text-anchor="end" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2" fill="${b.accent}">${esc(unit)}</text>
  ${stripes}
</g>
</svg>`;
}
