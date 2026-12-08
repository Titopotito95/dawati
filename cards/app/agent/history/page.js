import { requireAgent } from "@/lib/auth";
import { listHistory } from "@/lib/store";
import AgentShell from "@/components/AgentShell";
import HistoryList from "@/components/HistoryList";

export const dynamic = "force-dynamic";
const PAGE = 100;

export default async function AgentHistory({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const before = /^\d+$/.test(sp?.before || "") ? sp.before : undefined;
  const events = await listHistory({ agentId: agent.id, forAgent: true, before, limit: PAGE });
  return (
    <AgentShell active="history" agent={agent}>
      <p className="muted small">سجلك الكامل: مشترياتك، الأكواد التي وصلتك، شحن محفظتك، والدخول إلى حسابك.</p>
      <HistoryList
        events={events}
        moreHref={events.length === PAGE ? `/agent/history?before=${events[events.length - 1].id}` : null}
      />
    </AgentShell>
  );
}
