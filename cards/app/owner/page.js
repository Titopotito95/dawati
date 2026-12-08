import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listOrders, stats } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash, formatDate } from "@/lib/format";
import { deliver, cancel, saveCodes, refundRest } from "./actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import CodeList from "@/components/CodeList";
import StatusBadge from "@/components/StatusBadge";
import SubmitButton from "@/components/SubmitButton";
import AutoRefresh from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";

const FILTERS = [
  ["pending", "قيد التنفيذ"],
  ["delivered", "تم التسليم"],
  ["cancelled", "ملغية"],
  ["all", "الكل"],
];

export default async function OwnerOrders({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const f = flash(sp);
  const filter = FILTERS.some(([k]) => k === sp?.s) ? sp.s : "pending";
  const [orders, s] = await Promise.all([listOrders({ status: filter === "all" ? undefined : filter }), stats()]);
  return (
    <OwnerShell active="orders" owner={owner}>
      <AutoRefresh seconds={20} />
      <div className="stats">
        <div className="stat"><span>طلبات تنتظر</span><b className={s.pending ? "hot" : ""}>{s.pending}</b></div>
        <div className="stat"><span>مبيعات آخر 30 يوم</span><b>{formatMoney(s.sales30)}</b></div>
        <div className="stat"><span>أرصدة الوكلاء</span><b>{formatMoney(s.wallets)}</b></div>
        <div className="stat"><span>وكلاء نشطون</span><b>{s.agents}</b></div>
      </div>
      <Flash {...f} />
      <div className="chips">
        {FILTERS.map(([k, label]) => (
          <Link key={k} href={k === "pending" ? "/owner" : `/owner?s=${k}`} className={filter === k ? "chip chip-on" : "chip"}>{label}</Link>
        ))}
      </div>
      {orders.length === 0 ? (
        <div className="empty">{filter === "pending" ? "لا توجد طلبات جديدة حالياً ✓ (الصفحة تتحدث تلقائياً)" : "لا توجد طلبات"}</div>
      ) : (
        <div className="list">
          {orders.map((o) => (
            <div key={o.id} className={`order order-${o.status}`}>
              <div className="order-head">
                <div>
                  <b>#{o.no} — {o.product_name}</b> <span className="muted">× {o.quantity}</span>
                  <div className="muted small">
                    الوكيل: <b>{o.agent_name}</b>{o.agent_phone ? <> · <span dir="ltr">{o.agent_phone}</span></> : null} · {formatDate(o.created_at)}
                  </div>
                </div>
                <div className="order-side">
                  <b>{formatMoney(o.total)}</b>
                  <StatusBadge o={o} />
                </div>
              </div>
              {o.agent_note ? <p className="note">ملاحظة الوكيل: {o.agent_note}</p> : null}
              {o.status === "pending" ? (
                <div className="order-actions">
                  <form action={deliver} className="form">
                    <input type="hidden" name="id" value={o.id} />
                    {o.quantity > 1 ? <p className="muted small">اكتب الأكواد التي عندك واضغط إرسال: تصل للوكيل فوراً، والباقي ترسله لاحقاً.</p> : null}
                    {Array.from({ length: Number(o.quantity) }, (_, i) => (
                      <label key={i}>{o.quantity > 1 ? `كود الكرت ${i + 1} من ${o.quantity}` : "كود الكرت"}
                        <input name="code" required={i === 0} maxLength={500} dir="ltr" autoComplete="off" placeholder="XXXX-XXXX-XXXX" />
                      </label>
                    ))}
                    <label>ملاحظة للوكيل (اختياري)
                      <input name="note" maxLength={300} />
                    </label>
                    <SubmitButton className="btn">{o.quantity > 1 ? "إرسال الأكواد ✓" : "تسليم الكود ✓"}</SubmitButton>
                  </form>
                  <form action={cancel} className="cancel-form">
                    <input type="hidden" name="id" value={o.id} />
                    <input name="note" placeholder="سبب الإلغاء (اختياري)" maxLength={300} />
                    <SubmitButton className="btn btn-danger btn-small" confirm={`إلغاء الطلب #${o.no} وإرجاع ${formatMoney(o.total)} لمحفظة الوكيل؟`}>
                      إلغاء وإرجاع المبلغ
                    </SubmitButton>
                  </form>
                </div>
              ) : (
                <>
                  {o.codes ? <CodeList codes={o.codes} /> : null}
                  {o.refunded > 0 ? <p className="note">↩️ أُرجع للوكيل ثمن {o.refunded} {o.refunded === 1 ? "كرت" : "كروت"} ({formatMoney(o.refunded * o.unit_price)})</p> : null}
                  {o.status === "delivered" && o.missing > 0 ? (
                    <div className="missing-box">
                      <p className="notice">⏳ وصل للوكيل {o.cards - o.missing} من {o.cards} أكواد. باقي {o.missing}: اكتبها واضغط إرسال (كلها أو بعضها).</p>
                      <CodesForm o={o} label="إرسال الأكواد ✓" />
                      <form action={refundRest} className="cancel-form">
                        <input type="hidden" name="id" value={o.id} />
                        <input name="note" placeholder="سبب الإرجاع (اختياري)" maxLength={300} />
                        <SubmitButton className="btn btn-danger btn-small"
                          confirm={`إرجاع ثمن ${o.missing} ${o.missing === 1 ? "كرت ناقص" : "كروت ناقصة"} (${formatMoney(o.missing * o.unit_price)}) لمحفظة الوكيل؟ سيُغلق الطلب بالأكواد التي وصلته.`}>
                          إرجاع ثمن الكروت الناقصة ({formatMoney(o.missing * o.unit_price)})
                        </SubmitButton>
                      </form>
                    </div>
                  ) : o.status === "delivered" ? (
                    <details className="edit-codes">
                      <summary>تعديل الأكواد</summary>
                      <CodesForm o={o} label="حفظ الأكواد" />
                    </details>
                  ) : null}
                  {o.owner_note ? <p className="note">ملاحظتك: {o.owner_note}</p> : null}
                  {o.handled_at ? <p className="muted small">عولج في {formatDate(o.handled_at)}</p> : null}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </OwnerShell>
  );
}

/** One box per card, filled with the codes already sent (for completing or correcting them). */
function CodesForm({ o, label }) {
  const have = String(o.codes || "").split("\n").map((c) => c.trim()).filter(Boolean);
  return (
    <form action={saveCodes} className="form">
      <input type="hidden" name="id" value={o.id} />
      {Array.from({ length: Number(o.cards) }, (_, i) => (
        <label key={i}>{o.cards > 1 ? `كود الكرت ${i + 1} من ${o.cards}` : "كود الكرت"}
          <input name="code" required={i === 0} maxLength={500} dir="ltr" autoComplete="off" placeholder="XXXX-XXXX-XXXX" defaultValue={have[i] ?? ""} />
        </label>
      ))}
      <SubmitButton className="btn">{label}</SubmitButton>
    </form>
  );
}
