import { cardSvg } from "./cardArt.js";

/** Where a card's picture comes from: a photo file, an uploaded picture, or our drawn art (inline). */
export function imageSrc(p) {
  if (p.picture) return { src: p.picture, photo: true };
  if (p.art_brand && !p.uploaded) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, p.art_label, p.art_unit)), photo: false };
  }
  if (p.has_image) return { src: `/img/${p.id}?v=${p.v}`, photo: false };
  return null;
}

/** The brand's picture without a value on it (for the one card per brand on the home page). */
export function brandSrc(p) {
  if (p.art_brand && !p.uploaded && !p.picture) {
    return { src: "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(p.art_brand, "", "")), photo: false };
  }
  return imageSrc(p);
}
