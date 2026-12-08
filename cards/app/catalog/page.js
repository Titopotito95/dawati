import Link from "next/link";
import { listProducts } from "@/lib/store";
import { STORE_NAME } from "@/lib/brand";
import CardImage from "@/components/CardImage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `كروت ${STORE_NAME} — كل الكروت المتوفرة`,
  description: "كروت شحن ليبيانا والمدار وLTT، كروت الألعاب والمتاجر والاشتراكات المتوفرة لدى وكلائنا في ليبيا.",
};

/**
 * Public showcase: anyone can open it without logging in. It shows the cards the owner has not
 * hidden, with their pictures and whether they are available. No prices (agents set their own)
 * and no buying here: people buy from an agent.
 */
export default async function Catalog({ searchParams }) {
  const sp = await searchParams;
  const all = await listProducts();
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const cat = typeof sp?.c === "string" && categories.includes(sp.c) ? sp.c : null;
  const products = cat ? all.filter((p) => p.category === cat) : all;
  const available = all.filter((p) => p.in_stock).length;
  return (
    <main className="public">
      <header className="public-head">
        <div className="brand">
          <span className="logo-small">🎴</span>
          <span>{STORE_NAME}</span>
        </div>
        <Link className="btn btn-small btn-ghost" href="/agent/login">دخول الوكلاء</Link>
      </header>
      <section className="public-hero">
        <h1>كل الكروت المتوفرة لدينا</h1>
        <p className="muted">
          {available} كرت متوفر الآن: شحن رصيد ليبيا، قنوات الرياضة، الألعاب، المتاجر والاشتراكات.
          للشراء تواصل مع أحد وكلائنا.
        </p>
      </section>
      {categories.length > 1 ? (
        <div className="chips">
          <Link href="/catalog" className={!cat ? "chip chip-on" : "chip"}>الكل</Link>
          {categories.map((c) => (
            <Link key={c} href={`/catalog?c=${encodeURIComponent(c)}`} className={cat === c ? "chip chip-on" : "chip"}>{c}</Link>
          ))}
        </div>
      ) : null}
      {products.length === 0 ? <div className="empty">لا توجد كروت حالياً</div> : (
        <div className="grid">
          {products.map((p) => (
            <div key={p.id} className={p.in_stock ? "card" : "card card-out"}>
              <CardImage product={p} />
              <div className="card-body">
                {p.category ? <span className="cat">{p.category}</span> : null}
                <h3>{p.name}</h3>
                {p.description ? <p className="muted small clamp">{p.description}</p> : null}
                <div className="card-foot">
                  {p.in_stock
                    ? <span className="status status-delivered">✓ متوفر</span>
                    : <span className="status status-pending">غير متوفر حالياً</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <footer className="public-foot muted small">© {STORE_NAME} — ليبيا</footer>
    </main>
  );
}
