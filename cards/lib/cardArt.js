import { BRANDS } from "./catalog.js";

/**
 * Draws a gift-card style picture (SVG, 640×400) in the brand's colours with the brand name
 * written as text and the card's value. These are our own drawings, not the brands' logos:
 * upload the official picture with «تعديل» if you prefer.
 */

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function cardSvg(brandKey, label, unit) {
  const b = BRANDS[brandKey] || { word: brandKey, ar: "", c1: "#1e293b", c2: "#334155", accent: "#f5b301", ink: "#ffffff" };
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
