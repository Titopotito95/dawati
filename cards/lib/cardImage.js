import { cardSvg } from "./cardArt.js";

/** One picture for every card of a company (public/cards/brand-*.webp), unless the owner uploaded one. */
/**
 * Official pictures: each company's icon from its App Store page (Google Play's logo from
 * Wikimedia Commons). One picture for every card of the company, unless the owner uploads one.
 */
export const BRAND_PICTURES = {
  almadar: "/cards/icon-almadar.webp?v=1",
  amazon: "/cards/icon-amazon.webp?v=1",
  anghami: "/cards/icon-anghami.webp?v=1",
  apple: "/cards/icon-apple.webp?v=1",
  bein: "/cards/icon-bein.webp?v=1",
  binance: "/cards/icon-binance.webp?v=1",
  canva: "/cards/icon-canva.webp?v=1",
  capcut: "/cards/icon-capcut.webp?v=1",
  chatgpt: "/cards/icon-chatgpt.webp?v=1",
  coc: "/cards/icon-coc.webp?v=1",
  cod: "/cards/icon-cod.webp?v=1",
  discord: "/cards/icon-discord.webp?v=1",
  duolingo: "/cards/icon-duolingo.webp?v=1",
  efootball: "/cards/icon-efootball.webp?v=1",
  fcmobile: "/cards/icon-fcmobile.webp?v=1",
  fortnite: "/cards/icon-fortnite.webp?v=1",
  freefire: "/cards/icon-freefire.webp?v=1",
  gamepass: "/cards/icon-gamepass.webp?v=1",
  googleplay: "/cards/icon-googleplay.webp?v=1",
  jawaker: "/cards/icon-jawaker.webp?v=1",
  ltt: "/cards/icon-ltt.webp?v=1",
  minecraft: "/cards/icon-minecraft.webp?v=1",
  mlbb: "/cards/icon-mlbb.webp?v=1",
  netflix: "/cards/icon-netflix.webp?v=1",
  nintendo: "/cards/icon-nintendo.webp?v=1",
  osn: "/cards/icon-osn.webp?v=1",
  psn: "/cards/icon-psn.webp?v=1",
  psplus: "/cards/icon-psplus.webp?v=1",
  pubg: "/cards/icon-pubg.webp?v=1",
  roblox: "/cards/icon-roblox.webp?v=1",
  shahid: "/cards/icon-shahid.webp?v=1",
  shein: "/cards/icon-shein.webp?v=1",
  snapchat: "/cards/icon-snapchat.webp?v=1",
  spotify: "/cards/icon-spotify.webp?v=1",
  steam: "/cards/icon-steam.webp?v=1",
  telegram: "/cards/icon-telegram.webp?v=1",
  tiktok: "/cards/icon-tiktok.webp?v=1",
  tod: "/cards/icon-tod.webp?v=1",
  valorant: "/cards/icon-valorant.webp?v=1",
  xbox: "/cards/icon-xbox.webp?v=1",
  youtube: "/cards/icon-youtube.webp?v=1",
  zoom: "/cards/icon-zoom.webp?v=1",
  todsport: "/cards/icon-tod.webp?v=1",
  shahidsport: "/cards/icon-shahid.webp?v=1",
  razer: "/cards/brand-razer.webp?v=2",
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
const HOME_TILES = {};

/** The brand's picture without a value on it (for the one card per brand on the home page). */
export function brandSrc(p) {
  if (p.art_brand && !p.uploaded && HOME_TILES[p.art_brand]) return { src: HOME_TILES[p.art_brand], photo: true };
  if (p.art_brand && !p.uploaded && !p.picture && !BRAND_PICTURES[p.art_brand]) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, "", "")), photo: false };
  }
  return imageSrc(p);
}
