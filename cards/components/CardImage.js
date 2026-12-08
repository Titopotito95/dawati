import { imageSrc } from "@/lib/cardImage";

/**
 * Card picture: a photo (/cards/…), the company's picture, an uploaded picture (/img/…) or our
 * drawn art put straight into the page; a coloured tile with the name when there is nothing.
 */
export default function CardImage({ product, eager = false }) {
  const img = imageSrc(product);
  if (img) {
    return (
      <img className={img.photo ? "card-img card-photo" : "card-img"} src={img.src} alt={product.name}
        loading={eager ? "eager" : "lazy"} decoding="async" />
    );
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
