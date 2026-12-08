"use client";
import { useState } from "react";
import SubmitButton from "./SubmitButton";

function fmt(cents, currency) {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + currency;
}

export default function BuyForm({ action, productId, productName, price, balance, idemKey, currency }) {
  const [qty, setQty] = useState(1);
  const total = price * qty;
  const after = balance - total;
  const enough = after >= 0;
  return (
    <form action={action} className="form">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="key" value={idemKey} />
      <label>الكمية
        <div className="qty">
          <button type="button" className="btn btn-ghost" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="إنقاص">−</button>
          <input name="quantity" type="number" min={1} max={100} value={qty} dir="ltr"
            onChange={(e) => setQty(Math.min(100, Math.max(1, parseInt(e.target.value || "1", 10) || 1)))} />
          <button type="button" className="btn btn-ghost" onClick={() => setQty((q) => Math.min(100, q + 1))} aria-label="زيادة">+</button>
        </div>
      </label>
      <label>ملاحظة للإدارة (اختياري)
        <input name="note" maxLength={300} placeholder="مثلاً: رقم الزبون أو تفاصيل الحساب" />
      </label>
      <div className="summary">
        <div><span>رصيدك الحالي</span><b>{fmt(balance, currency)}</b></div>
        <div><span>المجموع</span><b>{fmt(total, currency)}</b></div>
        <div className={enough ? "" : "minus"}><span>رصيدك بعد الشراء</span><b>{enough ? fmt(after, currency) : "رصيد غير كافٍ"}</b></div>
      </div>
      {enough ? (
        <SubmitButton className="btn btn-block btn-big" pendingText="جارٍ تنفيذ الطلب…"
          confirm={`تأكيد شراء ${productName} × ${qty} بمبلغ ${fmt(total, currency)}؟ سيُخصم من محفظتك، وسيصلك الكود بعد قليل.`}>
          تأكيد الشراء
        </SubmitButton>
      ) : (
        <p className="notice">محفظتك فيها {fmt(balance, currency)} فقط، وهذا الطلب يحتاج {fmt(total, currency)}. اطلب من الإدارة شحن محفظتك، ثم اشترِ.</p>
      )}
    </form>
  );
}
