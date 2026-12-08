import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listHistory, listAgents, HISTORY_PERIODS } from "@/lib/store";
import PeriodChips from "@/components/PeriodChips";
import { isUuid } from "@/lib/actionHelpers";
import OwnerShell from "@/components/OwnerShell";
import AutoSelect from "@/components/AutoSelect";
import HistoryList from "@/components/HistoryList";

export const dynamic = "force-dynamic";

export const metadata = { title: "السجل — لوحة الإدارة" };

const GROUPS = [
  ["", "الكل"],
  ["orders", "الطلبات والأكواد"],
  ["wallet", "المحافظ"],
  ["agents", "الوكلاء والدخول"],
  ["cards", "الكروت"],
  ["account", "حسابي"],
];
const PAGE = 100;

export default async function OwnerHistory({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const group = GROUPS.some(([k]) => k && k === sp?.g) ? sp.g : "";
  const agentId = isUuid(sp?.agent || "") ? sp.agent : "";
  const before = /^\d+$/.test(sp?.before || "") ? sp.before : "";
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const [events, agents] = await Promise.all([
    listHistory({ agentId: agentId || undefined, group: group || undefined, before: before || undefined, period: period || undefined, limit: PAGE }),
    listAgents(),
  ]);
  const link = (o) => {
    const q = new URLSearchParams();
    const g = "g" in o ? o.g : group;
    const a = "agent" in o ? o.agent : agentId;
    if (g) q.set("g", g);
    if (a) q.set("agent", a);
    const pp = "p" in o ? o.p : period;
    if (pp) q.set("p", pp);
    if (o.before) q.set("before", o.before);
    const s = q.toString();
    return "/owner/history" + (s ? "?" + s : "");
  };
  const agent = agents.find((a) => a.id === agentId);
  return (
    <OwnerShell active="history" owner={owner}>
      <h1>السجل {agent ? <span className="muted">— {agent.username}</span> : null}</h1>
      <p className="muted small">كل ما يحدث في المتجر مسجّل هنا: الطلبات، الأكواد المرسلة، شحن المحافظ، الإلغاء، الدخول، وتعديل الكروت.</p>
      <div className="chips">
        {GROUPS.map(([k, label]) => (
          <Link key={k || "all"} href={link({ g: k })} className={group === k ? "chip chip-on" : "chip"}>{label}</Link>
        ))}
      </div>
      <PeriodChips value={period} href={(k) => link({ p: k })} />
      <form className="history-filter" action="/owner/history">
        {group ? <input type="hidden" name="g" value={group} /> : null}
        {period ? <input type="hidden" name="p" value={period} /> : null}
        <AutoSelect key={agentId || "all"} name="agent" defaultValue={agentId} aria-label="الوكيل">
          <option value="">كل الوكلاء</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.username}</option>)}
        </AutoSelect>
        <noscript><button className="btn btn-small" type="submit">عرض</button></noscript>
        {agentId ? <Link className="link-small" href={link({ agent: "" })}>إلغاء الفلتر</Link> : null}
      </form>
      <HistoryList
        events={events}
        owner
        moreHref={events.length === PAGE ? link({ before: events[events.length - 1].id }) : null}
      />
    </OwnerShell>
  );
}
