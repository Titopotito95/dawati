import { requireAgent } from "@/lib/auth";
import { listRefunds, HISTORY_PERIODS } from "@/lib/store";
import AgentShell from "@/components/AgentShell";
import RefundList from "@/components/RefundList";
import PeriodChips from "@/components/PeriodChips";

export const dynamic = "force-dynamic";

export const metadata = { title: "المرتجعات — لوحة الوكيل" };

export default async function AgentRefunds({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const data = await listRefunds({ agentId: agent.id, period: period || undefined });
  return (
    <AgentShell active="refunds" agent={agent}>
      <p className="muted small">كل مبلغ رجع لمحفظتك: طلب أُلغي، أو ثمن كروت لم تتوفر.</p>
      <PeriodChips value={period} href={(k) => (k ? `/agent/refunds?p=${k}` : "/agent/refunds")} />
      <RefundList data={data} periodLabel={period ? HISTORY_PERIODS[period][0] : "كل الفترات"} />
    </AgentShell>
  );
}
