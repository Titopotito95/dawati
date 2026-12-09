import crypto from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAgent } from "@/lib/auth";
import { getProduct } from "@/lib/store";
import { formatMoney, CURRENCY } from "@/lib/money";
import { flash } from "@/lib/format";
import { isUuid } from "@/lib/actionHelpers";
import { buy } from "../../actions";
import AgentShell from "@/components/AgentShell";
import Flash from "@/components/Flash";
import CardImage from "@/components/CardImage";
import BuyForm from "@/components/BuyForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = isUuid(id) ? await getProduct(id) : null;
  return { title: `شراء ${p ? p.name : "كرت"} — لوحة الوكيل` };
}

export default async function BuyCard({ params, searchParams }) {
  const { id } = await params;
  const agent = await requireAgent(isUuid(id) ? `/agent/buy/${id}` : undefined);
  if (!isUuid(id)) notFound();
  const p = await getProduct(id);
  if (!p || !p.active) notFound();
  const f = flash(await searchParams);
  return (
    <AgentShell active="cards" agent={agent}>
      <Link href="/#cards" className="link-small">→ كل الكروت</Link>
      <Flash {...f} />
      <section className="panel buy">
        <div className="buy-img"><CardImage product={p} /></div>
        <div className="buy-body">
          {p.category ? <span className="cat">{p.category}</span> : null}
          <h1>{p.name}</h1>
          {p.description ? <p className="muted">{p.description}</p> : null}
          {p.price != null ? <div className="price big">{formatMoney(p.price)} <span className="muted small">للكرت الواحد</span></div> : null}
          {p.in_stock && p.price == null ? (
            <p className="notice">⏳ سعر هذا الكرت لم يُحدَّد بعد. سيتوفر للشراء قريباً.</p>
          ) : p.in_stock ? (
            <BuyForm
              action={buy}
              productId={p.id}
              productName={p.name}
              price={Number(p.price)}
              balance={Number(agent.balance)}
              idemKey={crypto.randomUUID()}
              currency={CURRENCY}
            />
          ) : (
            <p className="notice">⛔ هذا الكرت غير متوفر حالياً. سيعود قريباً، ولن يُخصم شيء من محفظتك.</p>
          )}
        </div>
      </section>
    </AgentShell>
  );
}
