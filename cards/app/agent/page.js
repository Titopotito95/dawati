import Link from "next/link";
import { requireAgent } from "@/lib/auth";
import { listProducts } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash } from "@/lib/format";
import AgentShell from "@/components/AgentShell";
import Flash from "@/components/Flash";
import CardImage from "@/components/CardImage";

export const dynamic = "force-dynamic";

export const metadata = { title: "الكروت — لوحة الوكيل" };

export default async function AgentCards({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const f = flash(sp);
  const all = await listProducts();
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const cat = typeof sp?.c === "string" && categories.includes(sp.c) ? sp.c : null;
  const products = cat ? all.filter((p) => p.category === cat) : all;
  return (
    <AgentShell active="cards" agent={agent}>
      <Flash {...f} />
      {categories.length > 1 ? (
        <div className="chips">
          <Link href="/agent" className={!cat ? "chip chip-on" : "chip"}>الكل</Link>
          {categories.map((c) => (
            <Link key={c} href={`/agent?c=${encodeURIComponent(c)}`} className={cat === c ? "chip chip-on" : "chip"}>{c}</Link>
          ))}
        </div>
      ) : null}
      {products.length === 0 ? <div className="empty">لا توجد كروت متاحة حالياً</div> : (
        <div className="grid">
          {products.map((p) => (
            <Link key={p.id} href={`/agent/buy/${p.id}`} className={p.in_stock ? "card card-link" : "card card-link card-out"}>
              <CardImage product={p} />
              <div className="card-body">
                {p.category ? <span className="cat">{p.category}</span> : null}
                <h3>{p.name}</h3>
                {p.description ? <p className="muted small clamp">{p.description}</p> : null}
                <div className="card-foot">
                  <div className="price">{formatMoney(p.price)}</div>
                  {p.in_stock ? <span className="btn btn-small">شراء</span> : <span className="status status-pending">غير متوفر</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AgentShell>
  );
}
