import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/format";

const KIND = {
  topup: ["💵", "شحن من الإدارة"],
  deduct: ["➖", "خصم من الإدارة"],
  purchase: ["🛒", "شراء"],
  refund: ["↩️", "استرجاع من الإدارة"],
};

/** "إرجاع ثمن 1 كرت من الطلب #8" → "إرجاع ثمن 1 كرت" (the order number has its own tag). */
function cleanNote(t) {
  const s = String(t.note || "").replace(/\s*(من )?الطلب #\d+/g, "").replace(/^استرجاع$/, "").trim();
  if (!s && t.kind === "refund") return "إلغاء الطلب";
  return s;
}

/** Wallet movements: every number in its own column, lined up. */
export default function WalletTable({ tx }) {
  if (!tx.length) return <div className="empty">لا توجد حركات بعد</div>;
  return (
    <div className="table-wrap">
      <table className="table wallet-table">
        <thead>
          <tr>
            <th>التاريخ</th>
            <th>العملية</th>
            <th className="num">المبلغ</th>
            <th className="num">الرصيد بعدها</th>
            <th>تفاصيل</th>
          </tr>
        </thead>
        <tbody>
          {tx.map((t) => {
            const [icon, label] = KIND[t.kind] || ["•", t.kind];
            const [day, time] = formatDate(t.created_at).split(" ");
            const plus = Number(t.amount) > 0;
            const note = cleanNote(t);
            return (
              <tr key={t.id}>
                <td className="when"><span>{day}</span><span className="muted">{time}</span></td>
                <td><span className={`kind kind-${t.kind}`}><span aria-hidden="true">{icon}</span> {label}</span></td>
                <td className={`num ${plus ? "plus" : "minus"}`}><bdi>{plus ? "+" : "−"}{formatMoney(Math.abs(Number(t.amount)))}</bdi></td>
                <td className="num"><bdi>{formatMoney(t.balance_after)}</bdi></td>
                <td className="details">
                  {t.order_no ? <span className="order-tag">طلب {t.order_no}</span> : null}
                  {note ? <span>{note}</span> : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
