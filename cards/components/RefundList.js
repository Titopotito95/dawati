import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/format";

/** Totals and one line per refund. `owner` adds the agent's name (a link to their refunds). */
export default function RefundList({ data, owner = false }) {
  const { totals, rows } = data;
  return (
    <>
      <div className="stats stats-2">
        <div className="stat"><span>كل المرتجعات</span><b>{formatMoney(totals.amount)}</b><span className="muted small">{totals.n} عملية</span></div>
        <div className="stat"><span>آخر 30 يوم</span><b>{formatMoney(totals.amount30)}</b><span className="muted small">{totals.n30} عملية</span></div>
      </div>
      {rows.length === 0 ? <div className="empty">لا توجد مرتجعات</div> : (
        <div className="history">
          {rows.map((r) => {
            const cards = r.unit_price ? Math.round(Number(r.amount) / Number(r.unit_price)) : null;
            return (
              <div key={r.id} className="hist hist-cancel">
                <span className="hist-icon" aria-hidden="true">↩️</span>
                <div className="hist-body">
                  <div className="hist-top">
                    <b>{r.order_no ? `طلب #${r.order_no} — ${r.product_name}` : r.message}</b>
                    <span className="plus" dir="ltr">+{formatMoney(r.amount)}</span>
                  </div>
                  <div className="small">
                    {r.whole_order ? "إلغاء الطلب وإرجاع المبلغ" : "إرجاع ثمن كروت لم تتوفر"}
                    {cards ? ` · ${cards} ${cards === 1 ? "كرت" : "كروت"}${r.quantity ? ` من ${r.quantity}` : ""}` : ""}
                  </div>
                  <div className="muted small">
                    {formatDate(r.at)}
                    {owner && r.agent_id ? <> · <Link href={`/owner/refunds?agent=${r.agent_id}`}>{r.agent_name}</Link></> : null}
                    {r.balance_after != null ? <> · {owner ? "رصيد الوكيل" : "رصيدك"} بعدها {formatMoney(r.balance_after)}</> : null}
                  </div>
                  {r.detail ? <p className="hist-detail small">السبب: {r.detail}</p> : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
