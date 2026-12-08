import { requireAgent } from "@/lib/auth";
import { listOrders } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash, formatDate } from "@/lib/format";
import AgentShell from "@/components/AgentShell";
import Flash from "@/components/Flash";
import CodeList from "@/components/CodeList";
import StatusBadge from "@/components/StatusBadge";
import { OrderQty, OrderMoney } from "@/components/OrderQty";
import AutoRefresh from "@/components/AutoRefresh";
import OrderBox from "@/components/OrderBox";
import OneOpen from "@/components/OneOpen";

export const dynamic = "force-dynamic";

export const metadata = { title: "طلباتي — لوحة الوكيل" };

export default async function AgentOrders({ searchParams }) {
  const agent = await requireAgent();
  const f = flash(await searchParams);
  const orders = await listOrders({ agentId: agent.id, limit: 200 });
  const waiting = orders.some((o) => o.status === "pending" || o.missing > 0);
  return (
    <AgentShell active="orders" agent={agent}>
      {waiting ? <AutoRefresh seconds={15} /> : null}
      <Flash {...f} />
      {orders.length === 0 ? <div className="empty">لا توجد طلبات بعد</div> : (
        <>
          <p className="muted small">اضغط على أي طلب لرؤية الأكواد.</p>
          <OneOpen className="list acc-list">
            {orders.map((o) => (
              <OrderBox
                key={o.id}
                o={o}
                head={
                  <>
                    <div className="acc-main">
                      <b>#{o.no} — {o.product_name}</b> <OrderQty o={o} />
                      <div className="muted small">{formatDate(o.created_at)}</div>
                    </div>
                    <div className="order-side">
                      <OrderMoney o={o} />
                      <StatusBadge o={o} />
                    </div>
                  </>
                }
              >
                {o.status === "pending" ? <p className="muted small">⏳ انتظر، سيصلك الكود قريباً. الإدارة تجهّز طلبك الآن.</p> : null}
                {o.status === "delivered" && o.codes ? <CodeList codes={o.codes} copy /> : null}
                {o.refunded > 0 ? <p className="note">↩️ رجع لمحفظتك ثمن {o.refunded} {o.refunded === 1 ? "كرت" : "كروت"} لم تتوفر ({formatMoney(o.refunded * o.unit_price)})</p> : null}
                {o.status === "delivered" && o.missing > 0 ? <p className="muted small">⏳ باقي {o.missing} {o.missing === 1 ? "كود" : "أكواد"}، ستصلك هنا قريباً.</p> : null}
                {o.status === "cancelled" ? <p className="muted small">أُلغي هذا الطلب ورجع المبلغ لمحفظتك.</p> : null}
                {o.owner_note ? <p className="note">من الإدارة: {o.owner_note}</p> : null}
              </OrderBox>
            ))}
          </OneOpen>
        </>
      )}
    </AgentShell>
  );
}
