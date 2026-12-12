import { cardSvg } from "./cardArt.js";

/** One picture for every card of a company (public/cards/brand-*.webp), unless the owner uploaded one. */
export const BRAND_PICTURES = {
  igviews: "/cards/brand-igviews.webp?v=1",
  iglikes: "/cards/brand-iglikes.webp?v=1",
  igfollowers: "/cards/brand-igfollowers.webp?v=1",
  fbviews: "/cards/brand-fbviews.webp?v=1",
  fblikes: "/cards/brand-fblikes.webp?v=1",
  fbfollowers: "/cards/brand-fbfollowers.webp?v=1",
  igads: "/cards/brand-igads.webp?v=1",
  fbads: "/cards/brand-fbads.webp?v=1",
  fbverified: "/cards/brand-fbverified.webp?v=1",
  waverified: "/cards/brand-waverified.webp?v=1",
  igverified: "/cards/brand-igverified.webp?v=1",
  temu: "/cards/brand-temu.webp?v=1",
  aliexpress: "/cards/brand-aliexpress.webp?v=1",
  alibaba: "/cards/brand-alibaba.webp?v=1",
  bloodstrike: "/cards/brand-bloodstrike.webp?v=2",
  identityv: "/cards/brand-identityv.webp?v=1",
  hsr: "/cards/brand-hsr.webp?v=1",
  clashroyale: "/cards/brand-clashroyale.webp?v=1",
  todmobile: "/cards/brand-todmobile.webp?v=1",
  claude: "/cards/brand-claude.webp?v=1",
  wow: "/cards/brand-wow.webp?v=1",
  coc: "/cards/brand-coc.webp?v=2",
  gemini: "/cards/brand-gemini.webp?v=2",
  almadar: "/cards/brand-almadar.webp?v=1",
  libyana: "/cards/brand-libyana.webp?v=2",
  spotify: "/cards/brand-spotify.webp?v=2",
  youtube: "/cards/brand-youtube.webp?v=3",
  tod: "/cards/brand-tod.webp?v=4",
  discord: "/cards/brand-discord.webp?v=5",
  chatgpt: "/cards/brand-chatgpt.webp?v=6",
  anghami: "/cards/brand-anghami.webp?v=2",
  snapchat: "/cards/brand-snapchat.webp?v=2",
  telegram: "/cards/brand-telegram.webp?v=3",
  tiktok: "/cards/brand-tiktok.webp?v=2",
  capcut: "/cards/brand-capcut.webp?v=5",
  binance: "/cards/brand-binance.webp?v=5",
  netflix: "/cards/brand-netflix.webp?v=2",
  apple: "/cards/brand-apple.webp?v=5",
  googleplay: "/cards/brand-googleplay.webp?v=5",
  razer: "/cards/brand-razer.webp?v=6",
  amazon: "/cards/brand-amazon.webp?v=3",
  osn: "/cards/brand-osn.webp?v=4",
  shahid: "/cards/brand-shahid.webp?v=2",
  psplus: "/cards/brand-psplus.webp?v=3",
  gamepass: "/cards/brand-gamepass.webp?v=5",
  steam: "/cards/brand-steam.webp?v=4",
  shein: "/cards/brand-shein.webp?v=4",
  pubg: "/cards/brand-pubg.webp?v=8",
  freefire: "/cards/brand-freefire.webp?v=7",
  valorant: "/cards/brand-valorant.webp?v=4",
  fcmobile: "/cards/brand-fcmobile.webp?v=4",
  efootball: "/cards/brand-efootball.webp?v=4",
  roblox: "/cards/brand-roblox.webp?v=6",
  ltt: "/cards/brand-ltt.webp?v=7",
  bein: "/cards/brand-bein.webp?v=5",
  todsport: "/cards/brand-todsport.webp?v=6",
  shahidsport: "/cards/brand-shahidsport.webp?v=5",
  jawaker: "/cards/brand-jawaker.webp?v=7",
  cod: "/cards/brand-cod.webp?v=6",
  mlbb: "/cards/brand-mlbb.webp?v=8",
  fortnite: "/cards/brand-fortnite.webp?v=7",
  psn: "/cards/brand-psn.webp?v=4",
  xbox: "/cards/brand-xbox.webp?v=4",
  nintendo: "/cards/brand-nintendo.webp?v=4",
  minecraft: "/cards/brand-minecraft.webp?v=3",
  zoom: "/cards/brand-zoom.webp?v=4",
  canva: "/cards/brand-canva.webp?v=5",
  duolingo: "/cards/brand-duolingo.webp?v=3",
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
