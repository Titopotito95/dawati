import { centsToInput } from "@/lib/money";
import SubmitButton from "./SubmitButton";

export default function ProductForm({ action, product, submitLabel }) {
  return (
    <form action={action} className="form grid-2">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <label>اسم الكرت
        <input name="name" required minLength={2} maxLength={80} defaultValue={product?.name} placeholder="مثلاً: اشتراك شاهد VIP شهر" />
      </label>
      <label>القسم (اختياري)
        <input name="category" maxLength={40} defaultValue={product?.category} placeholder="مثلاً: اشتراكات / ألعاب / شحن" />
      </label>
      <label>السعر للوكيل
        <input name="price" required inputMode="decimal" dir="ltr" defaultValue={product ? centsToInput(product.price) : ""} placeholder="10" />
      </label>
      <label>صورة الكرت (اختياري، حتى 1.5 ميغابايت)
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
      </label>
      <label className="span-2">الوصف (اختياري)
        <textarea name="description" rows={2} maxLength={500} defaultValue={product?.description} />
      </label>
      <SubmitButton className="btn">{submitLabel}</SubmitButton>
    </form>
  );
}
