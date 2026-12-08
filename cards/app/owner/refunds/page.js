import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listRefunds, listAgents } from "@/lib/store";
import { isUuid } from "@/lib/actionHelpers";
import OwnerShell from "@/components/OwnerShell";
import RefundList from "@/components/RefundList";

export const dynamic = "force-dynamic";

export default async function OwnerRefunds({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const agentId = isUuid(sp?.agent || "") ? sp.agent : "";
  const [data, agents] = await Promise.all([listRefunds({ agentId: agentId || undefined }), listAgents()]);
  const agent = agents.find((a) => a.id === agentId);
  return (
    <OwnerShell active="refunds" owner={owner}>
      <h1>المرتجعات {agent ? <span className="muted">— {agent.username}</span> : null}</h1>
      <p className="muted small">كل إلغاء طلب، وكل إرجاع ثمن كرت لم يتوفر، مع المبلغ الذي رجع لمحفظة الوكيل والسبب.</p>
      <form className="history-filter" action="/owner/refunds">
        <select name="agent" defaultValue={agentId} aria-label="الوكيل">
          <option value="">كل الوكلاء</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.username}</option>)}
        </select>
        <button className="btn btn-small" type="submit">عرض</button>
        {agentId ? <Link className="link-small" href="/owner/refunds">إلغاء الفلتر</Link> : null}
      </form>
      <RefundList data={data} owner />
    </OwnerShell>
  );
}
