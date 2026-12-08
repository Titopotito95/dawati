import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getProduct } from "@/lib/store";
import { flash } from "@/lib/format";
import { isUuid } from "@/lib/actionHelpers";
import { editProduct } from "../../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import CardImage from "@/components/CardImage";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "تعديل كرت — لوحة الإدارة" };

export default async function EditCard({ params, searchParams }) {
  const owner = await requireOwner();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const p = await getProduct(id);
  if (!p) notFound();
  const f = flash(await searchParams);
  return (
    <OwnerShell active="cards" owner={owner}>
      <Link href="/owner/cards" className="link-small">→ كل الكروت</Link>
      <Flash {...f} />
      <section className="panel">
        <h2>تعديل الكرت</h2>
        <div className="edit-preview"><CardImage product={p} /></div>
        <p className="muted small">اترك الصورة فارغة للإبقاء على الصورة الحالية. تغيير السعر لا يؤثر على الطلبات السابقة.</p>
        <ProductForm action={editProduct} product={p} submitLabel="حفظ التعديلات" />
      </section>
    </OwnerShell>
  );
}
