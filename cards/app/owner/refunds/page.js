import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listRefunds, listAgents, HISTORY_PERIODS } from "@/lib/store";
import { isUuid } from "@/lib/actionHelpers";
import OwnerShell from "@/components/OwnerShell";
import AutoSelect from "@/components/AutoSelect";
import RefundList from "@/components/RefundList";
import PeriodChips from "@/components/PeriodChips";

export const dynamic = "force-dynamic";

export const metadata = { title: "المرتجعات — لوحة الإدارة" };

export default async function OwnerRefunds({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const agentId = isUuid(sp?.agent || "") ? sp.agent : "";
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const [data, agents] = await Promise.all([
    listRefunds({ agentId: agentId || undefined, period: period || undefined }),
    listAgents(),
  ]);
  const agent = agents.find((a) => a.id === agentId);
  const link = (p, a) => {
    const q = new URLSearchParams();
    if (a) q.set("agent", a);
    if (p) q.set("p", p);
    const s = q.toString();
    return "/owner/refunds" + (s ? "?" + s : "");
  };
  return (
    <OwnerShell active="refunds" owner={owner}>
      <h1>المرتجعات {agent ? <span className="muted">— {agent.username}</span> : null}</h1>
      <p className="muted small">كل إلغاء طلب، وكل إرجاع ثمن كرت لم يتوفر، مع المبلغ الذي رجع لمحفظة الوكيل والسبب.</p>
      <PeriodChips value={period} href={(k) => link(k, agentId)} />
      <form className="history-filter" action="/owner/refunds">
        {period ? <input type="hidden" name="p" value={period} /> : null}
        <AutoSelect key={agentId || "all"} name="agent" defaultValue={agentId} aria-label="الوكيل">
          <option value="">كل الوكلاء</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.username}</option>)}
        </AutoSelect>
        <noscript><button className="btn btn-small" type="submit">عرض</button></noscript>
        {agentId ? <Link className="link-small" href={link(period, "")}>إلغاء الفلتر</Link> : null}
      </form>
      <RefundList data={data} owner periodLabel={period ? HISTORY_PERIODS[period][0] : "كل الفترات"} />
    </OwnerShell>
  );
}
