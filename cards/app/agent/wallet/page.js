import { requireAgent } from "@/lib/auth";
import { walletHistory } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { formatDate, TX_LABEL } from "@/lib/format";
import AgentShell from "@/components/AgentShell";

export const dynamic = "force-dynamic";

export default async function AgentWallet() {
  const agent = await requireAgent();
  const tx = await walletHistory(agent.id, 200);
  return (
    <AgentShell active="wallet" agent={agent}>
      <div className="big-balance solo"><span>رصيد محفظتك</span><b>{formatMoney(agent.balance)}</b></div>
      <p className="muted small">لشحن المحفظة ادفع للإدارة، وسيُضاف الرصيد هنا مباشرة.</p>
      <section className="panel">
        <h2>حركة المحفظة</h2>
        {tx.length === 0 ? <div className="empty">لا توجد حركات بعد</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>التاريخ</th><th>العملية</th><th>المبلغ</th><th>الرصيد بعدها</th><th>تفاصيل</th></tr></thead>
              <tbody>
                {tx.map((t) => (
                  <tr key={t.id}>
                    <td className="small">{formatDate(t.created_at)}</td>
                    <td>{TX_LABEL[t.kind]}</td>
                    <td className={t.amount > 0 ? "plus" : "minus"} dir="ltr">{t.amount > 0 ? "+" : "−"}{formatMoney(Math.abs(t.amount))}</td>
                    <td>{formatMoney(t.balance_after)}</td>
                    <td className="small">{t.order_no ? `طلب #${t.order_no} · ` : ""}{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AgentShell>
  );
}
