import { requireAgent } from "@/lib/auth";
import { listRefunds } from "@/lib/store";
import AgentShell from "@/components/AgentShell";
import RefundList from "@/components/RefundList";

export const dynamic = "force-dynamic";

export default async function AgentRefunds() {
  const agent = await requireAgent();
  const data = await listRefunds({ agentId: agent.id });
  return (
    <AgentShell active="refunds" agent={agent}>
      <p className="muted small">كل مبلغ رجع لمحفظتك: طلب أُلغي، أو ثمن كروت لم تتوفر.</p>
      <RefundList data={data} />
    </AgentShell>
  );
}
