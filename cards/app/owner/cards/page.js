import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listProducts } from "@/lib/store";
import { formatMoney, centsToInput, CURRENCY } from "@/lib/money";
import { flash } from "@/lib/format";
import { addProduct, quickPrice, toggleProduct, toggleStock, removeProduct, removeSelected, removeCategory, restoreCards } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import CardImage from "@/components/CardImage";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "الكروت — لوحة الإدارة" };

/** Cards grouped by section, keeping the list order. */
function groups(products) {
  const map = new Map();
  for (const p of products) {
    const k = p.category || "بدون قسم";
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  }
  return [...map.entries()];
}

export default async function OwnerCards({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  const products = await listProducts({ includeHidden: true });
  return (
    <OwnerShell active="cards" owner={owner}>
      <Flash {...f} />
      <details className="panel add-panel">
        <summary><h2>+ إضافة كرت جديد</h2></summary>
        <ProductForm action={addProduct} submitLabel="إضافة الكرت" />
      </details>

      <div className="toolbar">
        <h2 className="section-title">الكروت ({products.length})</h2>
        <div className="toolbar-actions">
          <form id="bulk" action={removeSelected}>
            <SubmitButton className="btn btn-danger btn-small" confirm="حذف كل الكروت المحددة نهائياً؟">🗑 حذف المحدد</SubmitButton>
          </form>
          <form action={restoreCards}>
            <SubmitButton className="btn btn-ghost btn-small" confirm="إضافة الكروت الجاهزة الناقصة (التي حذفتها سابقاً)؟">↺ إضافة الكروت الجاهزة</SubmitButton>
          </form>
        </div>
      </div>
      <p className="muted small">علّم ☑ على الكروت التي لا تريدها ثم اضغط «حذف المحدد»، أو احذف قسماً كاملاً. غيّر السعر مباشرة من خانة السعر ثم «حفظ»، أو اضغط «تعديل» لتغيير الاسم والصورة والوصف. الوكلاء يرون الكروت فقط ولا يستطيعون تعديلها.</p>

      {products.length === 0 ? <div className="empty">لا توجد كروت. اضغط «إضافة الكروت الجاهزة» أو أضف كرتاً جديداً.</div> : null}
      {groups(products).map(([cat, items]) => (
        <section key={cat} className="cat-group">
          <div className="cat-head">
            <h3>{cat} <span className="muted small">({items.length})</span></h3>
            <form action={removeCategory}>
              <input type="hidden" name="category" value={cat === "بدون قسم" ? "" : cat} />
              <SubmitButton className="btn btn-danger btn-small" confirm={`حذف قسم «${cat}» كاملاً (${items.length} كرت)؟`}>حذف القسم</SubmitButton>
            </form>
          </div>
          <div className="grid">
            {items.map((p) => (
              <div key={p.id} className={`card${p.active ? "" : " card-hidden"}${p.in_stock ? "" : " card-out"}`}>
                <label className="pick" title="تحديد للحذف">
                  <input type="checkbox" name="ids" value={p.id} form="bulk" />
                </label>
                <CardImage product={p} />
                <div className="card-body">
                  <h3>{p.name}</h3>
                  <form action={quickPrice} className="price-form" title="تعديل السعر بسرعة">
                    <input type="hidden" name="id" value={p.id} />
                    <input name="price" defaultValue={centsToInput(p.price)} inputMode="decimal" dir="ltr" required aria-label={`سعر ${p.name}`} />
                    <span className="muted small">{CURRENCY}</span>
                    <SubmitButton className="btn btn-small" pendingText="…">حفظ</SubmitButton>
                  </form>
                  {!p.active ? <span className="status status-cancelled">مخفي عن الوكلاء</span> : null}
                  {!p.in_stock ? <span className="status status-pending">⛔ غير متوفر</span> : null}
                  <form action={toggleStock}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="inStock" value={p.in_stock ? "0" : "1"} />
                    <SubmitButton className={p.in_stock ? "btn btn-small btn-ghost btn-block stock-btn" : "btn btn-small btn-block stock-btn"} pendingText="…">
                      {p.in_stock ? "⛔ غير متوفر" : "✅ متوفر"}
                    </SubmitButton>
                  </form>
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
        </section>
      ))}
    </OwnerShell>
  );
}
