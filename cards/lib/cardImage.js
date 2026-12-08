import { cardSvg } from "./cardArt.js";

/** One picture for every card of a company (public/cards/brand-*.webp), unless the owner uploaded one. */
export const BRAND_PICTURES = {
  spotify: "/cards/brand-spotify.webp",
  youtube: "/cards/brand-youtube.webp",
  tod: "/cards/brand-tod.webp",
  discord: "/cards/brand-discord.webp",
  chatgpt: "/cards/brand-chatgpt.webp",
  anghami: "/cards/brand-anghami.webp",
  snapchat: "/cards/brand-snapchat.webp",
  telegram: "/cards/brand-telegram.webp",
  tiktok: "/cards/brand-tiktok.webp",
  capcut: "/cards/brand-capcut.webp",
  binance: "/cards/brand-binance.webp",
  netflix: "/cards/brand-netflix.webp",
  apple: "/cards/brand-apple.webp",
  googleplay: "/cards/brand-googleplay.webp",
  razer: "/cards/brand-razer.webp",
  amazon: "/cards/brand-amazon.webp",
  osn: "/cards/brand-osn.webp",
  shahid: "/cards/brand-shahid.webp",
  psplus: "/cards/brand-psplus.webp",
  gamepass: "/cards/brand-gamepass.webp",
  steam: "/cards/brand-steam.webp",
  shein: "/cards/brand-shein.webp",
  pubg: "/cards/brand-pubg.webp",
  freefire: "/cards/brand-freefire.webp",
  valorant: "/cards/brand-valorant.webp",
  fcmobile: "/cards/brand-fcmobile.webp",
  efootball: "/cards/brand-efootball.webp",
  roblox: "/cards/brand-roblox.webp",
  ltt: "/cards/brand-ltt.webp",
  bein: "/cards/brand-bein.webp",
  todsport: "/cards/brand-todsport.webp",
  shahidsport: "/cards/brand-shahidsport.webp",
  jawaker: "/cards/brand-jawaker.webp",
  cod: "/cards/brand-cod.webp",
  mlbb: "/cards/brand-mlbb.webp",
  fortnite: "/cards/brand-fortnite.webp",
  psn: "/cards/brand-psn.webp",
  xbox: "/cards/brand-xbox.webp",
  nintendo: "/cards/brand-nintendo.webp",
  minecraft: "/cards/brand-minecraft.webp",
  zoom: "/cards/brand-zoom.webp",
  canva: "/cards/brand-canva.webp",
  duolingo: "/cards/brand-duolingo.webp",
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
const HOME_TILES = { almadar: "/cards/brand-almadar-tile.webp" };

/** The brand's picture without a value on it (for the one card per brand on the home page). */
export function brandSrc(p) {
  if (p.art_brand && !p.uploaded && HOME_TILES[p.art_brand]) return { src: HOME_TILES[p.art_brand], photo: true };
  if (p.art_brand && !p.uploaded && !p.picture && !BRAND_PICTURES[p.art_brand]) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, "", "")), photo: false };
  }
  return imageSrc(p);
}
