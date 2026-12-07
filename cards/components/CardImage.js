/** Card picture, or a coloured tile with the card's name when there is no picture. */
export default function CardImage({ product }) {
  if (product.picture) {
    return <img className="card-img card-photo" src={product.picture} alt={product.name} loading="lazy" />;
  }
  if (product.has_image) {
    return <img className="card-img" src={`/img/${product.id}?v=${product.v}`} alt={product.name} loading="lazy" />;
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
