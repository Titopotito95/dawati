import { cardSvg } from "./cardArt.js";

/** One picture for every card of a company (public/cards/brand-*.webp), unless the owner uploaded one. */
export const BRAND_PICTURES = {
  coc: "/cards/brand-coc.webp?v=1",
  gemini: "/cards/brand-gemini.webp?v=1",
  libyana: "/cards/brand-libyana.webp?v=2",
  spotify: "/cards/brand-spotify.webp?v=2",
  youtube: "/cards/brand-youtube.webp?v=2",
  tod: "/cards/brand-tod.webp?v=3",
  discord: "/cards/brand-discord.webp?v=3",
  chatgpt: "/cards/brand-chatgpt.webp?v=4",
  anghami: "/cards/brand-anghami.webp?v=2",
  snapchat: "/cards/brand-snapchat.webp?v=2",
  telegram: "/cards/brand-telegram.webp?v=2",
  tiktok: "/cards/brand-tiktok.webp?v=2",
  capcut: "/cards/brand-capcut.webp?v=4",
  binance: "/cards/brand-binance.webp?v=4",
  netflix: "/cards/brand-netflix.webp?v=2",
  apple: "/cards/brand-apple.webp?v=3",
  googleplay: "/cards/brand-googleplay.webp?v=4",
  razer: "/cards/brand-razer.webp?v=5",
  amazon: "/cards/brand-amazon.webp?v=2",
  osn: "/cards/brand-osn.webp?v=3",
  shahid: "/cards/brand-shahid.webp?v=2",
  psplus: "/cards/brand-psplus.webp?v=3",
  gamepass: "/cards/brand-gamepass.webp?v=5",
  steam: "/cards/brand-steam.webp?v=3",
  shein: "/cards/brand-shein.webp?v=3",
  pubg: "/cards/brand-pubg.webp?v=7",
  freefire: "/cards/brand-freefire.webp?v=6",
  valorant: "/cards/brand-valorant.webp?v=3",
  fcmobile: "/cards/brand-fcmobile.webp?v=3",
  efootball: "/cards/brand-efootball.webp?v=3",
  roblox: "/cards/brand-roblox.webp?v=5",
  ltt: "/cards/brand-ltt.webp?v=6",
  bein: "/cards/brand-bein.webp?v=5",
  todsport: "/cards/brand-todsport.webp?v=5",
  shahidsport: "/cards/brand-shahidsport.webp?v=4",
  jawaker: "/cards/brand-jawaker.webp?v=6",
  cod: "/cards/brand-cod.webp?v=5",
  mlbb: "/cards/brand-mlbb.webp?v=6",
  fortnite: "/cards/brand-fortnite.webp?v=6",
  psn: "/cards/brand-psn.webp?v=4",
  xbox: "/cards/brand-xbox.webp?v=4",
  nintendo: "/cards/brand-nintendo.webp?v=3",
  minecraft: "/cards/brand-minecraft.webp?v=3",
  zoom: "/cards/brand-zoom.webp?v=3",
  canva: "/cards/brand-canva.webp?v=4",
  duolingo: "/cards/brand-duolingo.webp?v=2",
};

/** Where a card's picture comes from: a photo file, an uploaded picture, or our drawn art (inline). */
export function imageSrc(p) {
  if (p.art_brand && !p.uploaded && BRAND_PICTURES[p.art_brand]) return { src: BRAND_PICTURES[p.art_brand], photo: true };
  if (p.picture) return { src: p.picture, photo: true };
  if (p.art_brand && !p.uploaded) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, p.art_label, p.art_unit)), photo: false };
  }
  if (p.has_image) return { src: `/img/${p.id}?v=${p.v}`, photo: false };
  return null;
}

/** Pictures used only for the one card per company on the home page (the values keep their own). */
const HOME_TILES = { almadar: "/cards/brand-almadar-tile.webp?v=2" };

/** The brand's picture without a value on it (for the one card per brand on the home page). */
export function brandSrc(p) {
  if (p.art_brand && !p.uploaded && HOME_TILES[p.art_brand]) return { src: HOME_TILES[p.art_brand], photo: true };
  if (p.art_brand && !p.uploaded && !p.picture && !BRAND_PICTURES[p.art_brand]) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, "", "")), photo: false };
  }
  return imageSrc(p);
}
