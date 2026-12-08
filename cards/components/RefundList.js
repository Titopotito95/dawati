import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/format";

/** «عملية واحدة / عمليتان / 3 عمليات / 11 عملية». */
function ops(n) {
  if (n === 1) return "عملية واحدة";
  if (n === 2) return "عمليتان";
  if (n >= 3 && n <= 10) return `${n} عمليات`;
  return `${n} عملية`;
}
/** «كرت واحد / كرتان / 3 كروت / 11 كرت». */
export function cardsText(n) {
  if (n === 1) return "كرت واحد";
  if (n === 2) return "كرتان";
  if (n >= 3 && n <= 10) return `${n} كروت`;
  return `${n} كرت`;
}

/** Totals for the chosen period, then one tidy row per refund (same layout as the wallet). */
export default function RefundList({ data, owner = false, periodLabel = "كل الفترات" }) {
  const { totals, rows } = data;
  return (
    <>
      <div className="stats stats-3">
        <div className="stat"><span>مجموع المرتجعات ({periodLabel})</span><b>{formatMoney(totals.amount)}</b></div>
        <div className="stat"><span>عدد العمليات</span><b>{totals.n}</b><span className="muted small">{ops(totals.n)}</span></div>
        <div className="stat"><span>الكروت المُرجعة</span><b>{totals.cards}</b><span className="muted small">{cardsText(totals.cards)}</span></div>
      </div>
      {rows.length === 0 ? <div className="empty">لا توجد مرتجعات في هذه الفترة</div> : (
        <div className="table-wrap">
          <table className="table table-center refund-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>الطلب</th>
                <th>الكرت</th>
                <th>النوع</th>
                <th>الكروت المُرجعة</th>
                <th className="num">المبلغ المُرجع</th>
                <th className="num">{owner ? "رصيد الوكيل بعدها" : "رصيدك بعدها"}</th>
                {owner ? <th>الوكيل</th> : null}
                <th>السبب</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const [day, time] = formatDate(r.at).split(" ");
                const n = r.unit_price ? Math.round(Number(r.amount) / Number(r.unit_price)) : null;
                return (
                  <tr key={r.id}>
                    <td className="when"><span>{day}</span><span className="muted">{time}</span></td>
                    <td className="order-col">{r.order_no ? <span className="order-tag">طلب {r.order_no}</span> : null}</td>
                    <td>{r.product_name || "—"}</td>
                    <td>
                      <span className={`kind ${r.whole_order ? "kind-deduct" : "kind-refund"}`}>
                        {r.whole_order ? "إلغاء الطلب" : "كروت لم تتوفر"}
                      </span>
                    </td>
                    <td>{n ? <>{cardsText(n)}{r.quantity ? <span className="muted small"> من {r.quantity}</span> : null}</> : "—"}</td>
                    <td className="num plus"><bdi>+{formatMoney(r.amount)}</bdi></td>
                    <td className="num bal"><bdi>{r.balance_after != null ? formatMoney(r.balance_after) : "—"}</bdi></td>
                    {owner ? (
                      <td className="agent-col">{r.agent_id ? <Link href={`/owner/refunds?agent=${r.agent_id}`}>{r.agent_name}</Link> : "—"}</td>
                    ) : null}
                    <td className="details">{r.detail ? <span className="reason">{r.detail}</span> : <span className="no-reason">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
