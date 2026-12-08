import { requireAgent } from "@/lib/auth";
import { listHistory, HISTORY_PERIODS } from "@/lib/store";
import AgentShell from "@/components/AgentShell";
import HistoryList from "@/components/HistoryList";
import PeriodChips from "@/components/PeriodChips";

export const dynamic = "force-dynamic";

export const metadata = { title: "السجل — لوحة الوكيل" };
const PAGE = 100;

export default async function AgentHistory({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const before = /^\d+$/.test(sp?.before || "") ? sp.before : undefined;
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const events = await listHistory({ agentId: agent.id, forAgent: true, before, period: period || undefined, limit: PAGE });
  const link = (p, b) => {
    const q = new URLSearchParams();
    if (p) q.set("p", p);
    if (b) q.set("before", b);
    const s = q.toString();
    return "/agent/history" + (s ? "?" + s : "");
  };
  return (
    <AgentShell active="history" agent={agent}>
      <p className="muted small">سجلك الكامل: مشترياتك، الأكواد التي وصلتك، شحن محفظتك، والدخول إلى حسابك.</p>
      <PeriodChips value={period} href={(k) => link(k)} />
      <HistoryList
        events={events}
        moreHref={events.length === PAGE ? link(period, events[events.length - 1].id) : null}
      />
    </AgentShell>
  );
}
