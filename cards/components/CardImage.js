import { cardSvg } from "@/lib/cardArt";

/**
 * Card picture. Real photos (/cards/…) and uploaded pictures (/img/…) are files; the drawn
 * pictures of ready-made cards are put straight into the page (no extra request), so rows of
 * cards show at once while swiping.
 */
export default function CardImage({ product, eager = false }) {
  const loading = eager ? "eager" : "lazy";
  if (product.picture) {
    return <img className="card-img card-photo" src={product.picture} alt={product.name} loading={loading} decoding="async" />;
  }
  if (product.art_brand && !product.uploaded) {
    const src = "data:image/svg+xml;utf8," + encodeURIComponent(cardSvg(product.art_brand, product.art_label, product.art_unit));
    return <img className="card-img" src={src} alt={product.name} decoding="async" />;
  }
  if (product.has_image) {
    return <img className="card-img" src={`/img/${product.id}?v=${product.v}`} alt={product.name} loading={loading} decoding="async" />;
  }
  let h = 0;
  for (const ch of product.name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <div className="card-img card-img-empty" style={{ background: `linear-gradient(135deg, hsl(${h} 70% 45%), hsl(${(h + 40) % 360} 70% 30%))` }}>
      <span className="card-img-icon">🎴</span>
      <span className="card-img-name">{product.name}</span>
    </div>
  );
}
