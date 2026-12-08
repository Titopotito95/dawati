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
  const stripes = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    .map((i) => `<path d="M${-60 + i * 90} 420 L${160 + i * 90} -20" stroke="#ffffff" stroke-opacity="${i % 2 ? 0.03 : 0.055}" stroke-width="26"/>`)
    .join("");
  const len = String(label).length;
  const pillW = 170 + Math.max(0, len - 2) * 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs>
  <clipPath id="vc"><rect width="640" height="400" rx="30"/></clipPath>
  <linearGradient id="coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d47"/><stop offset="1" stop-color="#17191f"/></linearGradient>
  <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset="0.5" stop-color="#d4a843"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>
</defs>
<g clip-path="url(#vc)">
  <rect width="640" height="400" fill="#08090b"/>
  ${stripes}
  <rect width="640" height="400" fill="none" stroke="#2c2f36" stroke-width="3" rx="30"/>
</g>
<rect x="44" y="44" width="76" height="56" rx="10" fill="url(#chip)"/>
<path d="M44 72 H120 M69 44 V100 M95 44 V100" stroke="#a87f24" stroke-opacity="0.6" stroke-width="2"/>
<circle cx="490" cy="150" r="92" fill="url(#coin)" stroke="#4a4d57" stroke-width="6"/>
<circle cx="490" cy="150" r="76" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>
<g transform="translate(490 150) scale(80)" fill="${a}">
  <path d="M0 -0.17 L0.17 0 L0 0.17 L-0.17 0 Z"/>
  <path d="M-0.58 -0.17 L-0.41 0 L-0.58 0.17 L-0.75 0 Z"/>
  <path d="M0.58 -0.17 L0.75 0 L0.58 0.17 L0.41 0 Z"/>
  <path d="M-0.48 -0.30 L0 -0.78 L0.48 -0.30 L0.31 -0.13 L0 -0.44 L-0.31 -0.13 Z"/>
  <path d="M-0.48 0.30 L0 0.78 L0.48 0.30 L0.31 0.13 L0 0.44 L-0.31 0.13 Z"/>
</g>
<g transform="translate(60 240) scale(17)" fill="${a}">
  <path d="M0 -0.17 L0.17 0 L0 0.17 L-0.17 0 Z"/><path d="M-0.58 -0.17 L-0.41 0 L-0.58 0.17 L-0.75 0 Z"/><path d="M0.58 -0.17 L0.75 0 L0.58 0.17 L0.41 0 Z"/>
  <path d="M-0.48 -0.30 L0 -0.78 L0.48 -0.30 L0.31 -0.13 L0 -0.44 L-0.31 -0.13 Z"/><path d="M-0.48 0.30 L0 0.78 L0.48 0.30 L0.31 0.13 L0 0.44 L-0.31 0.13 Z"/>
</g>
<text x="84" y="256" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="800" font-size="46" letter-spacing="4" fill="${a}">${esc(b.word)}</text>
${label ? `<rect x="44" y="296" width="${pillW}" height="62" rx="18" fill="#e6ead2"/>
<text x="${44 + pillW / 2}" y="340" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="900" font-size="36"><tspan fill="#5d6a45">${esc(label)}</tspan><tspan fill="#0b0b0b"> ${esc(unit)}</tspan></text>` : ""}
</svg>`;
}

/** Amazon: dark navy card, «amazon» in white with the orange smile; the value small in a corner. */
function amazonSvg(label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs><linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset="0.5" stop-color="#d4a843"/><stop offset="1" stop-color="#f3d27a"/></linearGradient></defs>
<rect width="640" height="400" rx="30" fill="#161d2b"/>
${CHIP}
<text x="320" y="228" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="132" letter-spacing="-2" fill="#ffffff">amazon</text>
<path d="M138 262 C 230 318, 390 322, 482 270" fill="none" stroke="#f08a24" stroke-width="16" stroke-linecap="round"/>
<path d="M456 254 L490 266 L470 296" fill="none" stroke="#f08a24" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
${label ? `<text x="596" y="364" text-anchor="end" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="40" fill="#ffffff" fill-opacity="0.92">${esc(label)}</text>` : ""}
</svg>`;
}

/** Value in a corner (small), for the logo-style cards. */
function cornerValue(label, unit, color, x = 596, y = 364) {
  if (!label) return "";
  const u = unit && !/GIFT|LYD/.test(unit) ? ` <tspan font-size="22" font-weight="700">${esc(unit)}</tspan>` : "";
  return `<text x="${x}" y="${y}" text-anchor="end" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="40" fill="${color}">${esc(label)}${u}</text>`;
}

/** Almadar: teal card, «المدار الجديد» in white with the swoosh, the value in a yellow badge. */
function almadarSvg(label) {
  const bg = `<defs>
  <linearGradient id="am" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93d3d5"/><stop offset="1" stop-color="#5aaab0"/></linearGradient>
  <linearGradient id="num" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4eff0"/></linearGradient>
</defs>
<rect width="640" height="400" rx="30" fill="url(#am)"/>
<path d="M30 300 H610" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="7 7"/>
<g fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="3">
  <path d="M40 360 c 20 -30 60 -30 70 0 s 50 30 70 0"/><path d="M60 385 c 15 -22 45 -22 55 0 s 40 22 55 0"/>
  <circle cx="70" cy="345" r="14"/><circle cx="150" cy="372" r="10"/>
</g>`;
  const logo = (x, y, size) => `<g transform="translate(${x} ${y})">
  <g transform="translate(${-size * 0.75} ${size * 0.55}) scale(${size / 75})" fill="none" stroke="#ffffff" stroke-linecap="round">
    <path d="M-30 30 C -5 0, 25 -14, 58 -20" stroke-width="9"/><path d="M-20 48 C 5 22, 32 10, 62 6" stroke-width="6" stroke-opacity="0.85"/>
  </g>
  <text text-anchor="end" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-weight="800" font-size="${size}" fill="#ffffff">المدار الجديد</text>
</g>`;
  if (!label) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">${bg}
${logo(500, 160, 76)}
<text x="320" y="300" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="600" font-size="26" letter-spacing="2" fill="#ffffff" fill-opacity="0.9">www.almadar.ly</text>
</svg>`;
  }
  const long = String(label).length > 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">${bg}
<circle cx="160" cy="170" r="108" fill="#ffe44d"/>
<text x="160" y="${long ? 186 : 196}" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="${long ? 82 : 104}" fill="#1b1b1b">${esc(label)}</text>
<text x="160" y="240" text-anchor="middle" font-family="Tahoma, Arial, sans-serif" font-weight="700" font-size="30" fill="#1b1b1b">د.ل</text>
${logo(600, 170, 58)}
<text x="520" y="272" text-anchor="end" font-family="Helvetica Neue, Arial, sans-serif" font-weight="600" font-size="22" letter-spacing="1" fill="#ffffff" fill-opacity="0.9">www.almadar.ly</text>
</svg>`;
}

/** beIN SPORTS: dark purple glow, «beIN» thin and rounded, «SPORTS» under it. */
function beinSvg(label, unit) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs><linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset="0.5" stop-color="#d4a843"/><stop offset="1" stop-color="#f3d27a"/></linearGradient><radialGradient id="bg2" cx="0.5" cy="0.4" r="0.75"><stop offset="0" stop-color="#4b1f7a"/><stop offset="0.6" stop-color="#25103d"/><stop offset="1" stop-color="#0b0612"/></radialGradient></defs>
<rect width="640" height="400" rx="30" fill="url(#bg2)"/>
${CHIP}
<text x="320" y="215" text-anchor="middle" font-family="Quicksand, Varela Round, Nunito, Helvetica Neue, Arial, sans-serif" font-weight="300" font-size="150" letter-spacing="-4" fill="#ffffff"><tspan>be</tspan><tspan font-weight="800">IN</tspan></text>
<text x="352" y="286" text-anchor="middle" font-family="Quicksand, Varela Round, Nunito, Helvetica Neue, Arial, sans-serif" font-weight="400" font-size="62" letter-spacing="2" fill="#ffffff">SPORTS</text>
${cornerValue(label, unit, "#ffffff")}
</svg>`;
}

/** CapCut: light card, the black CapCut mark and the word «CapCut». */
function capcutSvg(label, unit) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs><linearGradient id="cc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f8fb"/><stop offset="1" stop-color="#dbe2ea"/></linearGradient></defs>
<rect width="640" height="400" rx="30" fill="url(#cc)"/>
<g transform="translate(320 150)" fill="none" stroke="#0b0b0b" stroke-width="26" stroke-linejoin="round" stroke-linecap="round">
  <path d="M-92 -78 H70 Q96 -78 78 -58 L-70 70 Q-90 88 -62 88 H70 Q96 88 78 70 L-70 -58"/>
  <path d="M70 -78 H100"/>
</g>
<text x="320" y="328" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="64" fill="#0b0b0b">CapCut</text>
${cornerValue(label, unit, "#0b0b0b")}
</svg>`;
}

export function cardSvg(brandKey, label, unit) {
  const b = BRANDS[brandKey] || { word: brandKey, ar: "", c1: "#1e293b", c2: "#334155", accent: "#f5b301", ink: "#ffffff" };
  if (b.pack) return packSvg(b, label, unit);
  if (b.style === "amazon") return amazonSvg(label);
  if (b.style === "almadar") return almadarSvg(label);
  if (b.style === "bein") return beinSvg(label, unit);
  if (b.style === "capcut") return capcutSvg(label, unit);
  return logoCardSvg(b, label, unit, brandKey);
}

/** The shared look: chip at the top, the brand name in the middle, a soft pattern, value small. */
const CHIP = `<g transform="translate(40 36)">
  <rect width="66" height="50" rx="9" fill="url(#chip)"/>
  <path d="M0 25 H66 M22 0 V50 M44 0 V50 M22 16 H44 M22 34 H44" stroke="#a87f24" stroke-opacity="0.55" stroke-width="2" fill="none"/>
</g>`;
/** Icons for the drawn cards (centred at 0,0, about 120 wide). */
const ICON = {
  psn: (a) => `<g stroke="#fff" stroke-width="9" fill="none" stroke-linejoin="round">
    <path d="M-38 -12 L-10 -56 L18 -12 Z" stroke="#5fe0c6"/><circle cx="36" cy="-34" r="22" stroke="#ff6b8b"/>
    <path d="M-50 14 L-14 50 M-14 14 L-50 50" stroke="#7fb7ff"/><rect x="18" y="14" width="38" height="38" rx="3" stroke="#e59cff"/></g>`,
  xbox: () => `<circle r="58" fill="#ffffff"/><path d="M-34 -40 C -8 -18, 8 -18, 34 -40 M-40 40 C -18 4, 18 4, 40 40 M-46 -22 C -16 0, -16 10, -42 34 M46 -22 C 16 0, 16 10, 42 34" stroke="#107c10" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  ltt: (a) => `<g fill="#fff">${[0, 1, 2, 3].map((i) => `<rect x="${-60 + i * 26}" y="${30 - i * 22}" width="18" height="${22 + i * 22}" rx="4" fill-opacity="${0.55 + i * 0.15}"/>`).join("")}</g>
    <text x="58" y="48" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="44" fill="${a}">4G</text>`,
  jawaker: () => `<g font-family="Segoe UI Symbol, DejaVu Sans, Arial" font-size="64" text-anchor="middle">
    <text x="-30" y="-6" fill="#ffffff">♠</text><text x="30" y="-6" fill="#ff5a6e">♥</text>
    <text x="-30" y="56" fill="#ff5a6e">♦</text><text x="30" y="56" fill="#ffffff">♣</text></g>`,
  mlbb: (a) => `<g stroke-linecap="round"><path d="M-48 48 L40 -40" stroke="#e9eef7" stroke-width="12"/><path d="M48 48 L-40 -40" stroke="#e9eef7" stroke-width="12"/>
    <path d="M-30 18 L-14 34 M30 18 L14 34" stroke="${a}" stroke-width="12"/><circle cx="-52" cy="52" r="9" fill="${a}"/><circle cx="52" cy="52" r="9" fill="${a}"/></g>`,
  cod: (a) => `<g fill="none" stroke="${a}" stroke-width="8"><circle r="48"/><circle r="10" fill="${a}"/><path d="M0 -68 V-28 M0 28 V68 M-68 0 H-28 M28 0 H68"/></g>`,
  fortnite: (a) => `<path d="M14 -64 L-34 6 H0 L-14 64 L36 -10 H2 Z" fill="${a}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
};
/** Faint shapes scattered on the background. */
const MOTIF = {
  psn: ["△", "○", "✕", "□"],
  jawaker: ["♠", "♥", "♦", "♣"],
};
function motif(brand) {
  const set = MOTIF[brand] || ["✦", "·", "✧"];
  const spots = [[120, 70], [560, 90], [600, 300], [90, 340], [470, 360], [210, 300], [520, 200], [170, 150]];
  return spots.map(([x, y], i) => `<text x="${x}" y="${y}" font-size="${[34, 26, 40, 30][i % 4]}" fill="#ffffff" fill-opacity="0.12" font-family="Segoe UI Symbol, DejaVu Sans, Arial" text-anchor="middle">${set[i % set.length]}</text>`).join("");
}

function logoCardSvg(b, label, unit, brandKey) {
  const dark = b.ink !== "#ffffff";
  const icon = ICON[brandKey];
  const iconSvg = icon
    ? icon(b.accent)
    : `<circle r="56" fill="${b.accent}" fill-opacity="0.95"/><text y="22" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="64" fill="${b.c1}">${esc(String(b.word).trim()[0] || "")}</text>`;
  const name = String(b.word);
  const nameSize = name.length > 13 ? 36 : name.length > 9 ? 42 : 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.c1}"/><stop offset="1" stop-color="${b.c2}"/></linearGradient>
  <radialGradient id="glow" cx="0.52" cy="0.42" r="0.55"><stop offset="0" stop-color="${b.accent}" stop-opacity="0.35"/><stop offset="1" stop-color="${b.accent}" stop-opacity="0"/></radialGradient>
  <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset="0.5" stop-color="#d4a843"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>
  <clipPath id="r"><rect width="640" height="400" rx="30"/></clipPath>
</defs>
<g clip-path="url(#r)">
  <rect width="640" height="400" fill="url(#bg)"/>
  ${motif(brandKey)}
  <rect width="640" height="400" fill="url(#glow)"/>
  <path d="M-40 400 L180 -20 L260 -20 L40 400 Z" fill="#ffffff" fill-opacity="0.05"/>
  <rect x="1" y="1" width="638" height="398" rx="29" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="2"/>
</g>
<g transform="translate(0 140)">${CHIP.replace('translate(40 36)', 'translate(40 36)')}</g>
<g transform="translate(330 165)">${iconSvg}</g>
<text x="330" y="${label ? 300 : 312}" text-anchor="middle" font-family="Helvetica Neue, Segoe UI, Arial, sans-serif" font-weight="800" font-size="${nameSize}" fill="${dark ? "#111" : "#ffffff"}">${esc(name)}</text>
<text x="330" y="${label ? 336 : 348}" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-weight="600" font-size="22" fill="${dark ? "#111" : "#ffffff"}" fill-opacity="0.75">${esc(b.ar)}</text>
${cornerValue(label, unit, dark ? "#111" : "#ffffff")}
</svg>`;
}
