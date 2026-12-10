import { requireOwner } from "@/lib/auth";
import { listProducts, listRecentDeletes } from "@/lib/store";
import { CURRENCY } from "@/lib/money";
import { flash } from "@/lib/format";
import { families } from "@/lib/families";
import {
  addProduct, quickSave, toggleProduct, toggleStock, removeProduct, removeFamily, familyStock, familyActive, undoDelete, restoreCards, saveOrder,
} from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import ProductForm from "@/components/ProductForm";
import OwnerFamilyGrid from "@/components/OwnerFamilyGrid";

export const dynamic = "force-dynamic";

export const metadata = { title: "الكروت — لوحة الإدارة" };

export default async function OwnerCards({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const f = flash(sp);
  const [products, deleted] = await Promise.all([listProducts({ includeHidden: true }), listRecentDeletes()]);
  const groups = families(products);
  const openKey = typeof sp?.f === "string" && groups.some((g) => g.key === sp.f) ? sp.f : null;
  return (
    <OwnerShell active="cards" owner={owner}>
      <Flash {...f} />
      {deleted.length ? (
        <section className="panel undo-panel">
          <b>🗑 حُذف مؤخراً، تستطيع استرجاعه</b>
          {deleted.map((d) => (
            <form key={d.id} action={undoDelete} className="undo-row">
              <input type="hidden" name="id" value={d.id} />
              <span className="undo-label">{d.label}</span>
              <span className="muted small">باقي {d.mins_left} {d.mins_left === 1 ? "دقيقة" : "دقائق"}</span>
              <SubmitButton className="btn btn-small" pendingText="…">↩️ استرجاع</SubmitButton>
            </form>
          ))}
        </section>
      ) : null}
      <details className="panel add-panel">
        <summary><h2>+ إضافة كرت جديد</h2></summary>
        <ProductForm action={addProduct} submitLabel="إضافة الكرت" />
      </details>

      <div className="toolbar">
        <h2 className="section-title">الكروت ({products.length})</h2>
        <div className="toolbar-actions">
          <form action={restoreCards}>
            <SubmitButton className="btn btn-ghost btn-small" confirm="إضافة الكروت الجاهزة الناقصة (التي حذفتها سابقاً)؟">↺ إضافة الكروت الجاهزة</SubmitButton>
          </form>
        </div>
      </div>
      <p className="muted small">نفس الكروت التي يراها الناس. اضغط على أي كرت لتعديل الاسم والسعر والوصف، أو لجعله «غير متوفر»، أو لإخفائه أو حذفه.</p>

      {products.length === 0 ? <div className="empty">لا توجد كروت. اضغط «إضافة الكروت الجاهزة» أو أضف كرتاً جديداً.</div> : (
        <OwnerFamilyGrid
          families={groups}
          openKey={openKey}
          currency={CURRENCY}
          actions={{ quickSave, toggleStock, toggleProduct, removeProduct, removeFamily, familyStock, familyActive, saveOrder }}
        />
      )}
    </OwnerShell>
  );
}
