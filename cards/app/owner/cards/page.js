import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listProducts } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash } from "@/lib/format";
import { addProduct, toggleProduct, removeProduct } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import CardImage from "@/components/CardImage";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function OwnerCards({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  const products = await listProducts({ includeHidden: true });
  return (
    <OwnerShell active="cards" owner={owner}>
      <Flash {...f} />
      <section className="panel">
        <h2>إضافة كرت جديد</h2>
        <ProductForm action={addProduct} submitLabel="إضافة الكرت" />
      </section>

      <h2 className="section-title">الكروت ({products.length})</h2>
      {products.length === 0 ? <div className="empty">لم تُضف أي كروت بعد</div> : (
        <div className="grid">
          {products.map((p) => (
            <div key={p.id} className={p.active ? "card" : "card card-hidden"}>
              <CardImage product={p} />
              <div className="card-body">
                {p.category ? <span className="cat">{p.category}</span> : null}
                <h3>{p.name}</h3>
                <div className="price">{formatMoney(p.price)}</div>
                {!p.active ? <span className="status status-cancelled">مخفي عن الوكلاء</span> : null}
                <div className="card-actions">
                  <Link className="btn btn-small btn-ghost" href={`/owner/cards/${p.id}`}>تعديل</Link>
                  <form action={toggleProduct}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="active" value={p.active ? "0" : "1"} />
                    <SubmitButton className="btn btn-small btn-ghost">{p.active ? "إخفاء" : "إظهار"}</SubmitButton>
                  </form>
                  <form action={removeProduct}>
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton className="btn btn-small btn-danger" confirm={`حذف «${p.name}» نهائياً؟`}>حذف</SubmitButton>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </OwnerShell>
  );
}
