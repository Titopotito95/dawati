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
      <label>السعر للوكيل (اتركه فارغاً إذا لم تحدده بعد)
        <input name="price" inputMode="decimal" dir="ltr" defaultValue={product && product.price != null ? centsToInput(product.price) : ""} placeholder="بدون سعر" />
      </label>
      <label>صورة الكرت من جهازك (اختياري، حتى 1.5 ميغابايت)
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
      </label>
      <label>أو رابط صورة من قوقل (اضغط على الصورة في قوقل ← «نسخ عنوان الصورة»)
        <input name="imageUrl" type="url" dir="ltr" placeholder="https://…/card.jpg" />
      </label>
      {product?.art_brand ? (
        <label className="check">
          <input type="hidden" name="brand" value={product.art_brand} />
          <input type="checkbox" name="wholeBrand" value="1" />
          ضع نفس الصورة على كل كروت هذه الشركة (مثلاً كل فئات ليبيانا)
        </label>
      ) : null}
      <label className="span-2">الوصف (اختياري)
        <textarea name="description" rows={2} maxLength={500} defaultValue={product?.description} />
      </label>
      <SubmitButton className="btn">{submitLabel}</SubmitButton>
    </form>
  );
}
