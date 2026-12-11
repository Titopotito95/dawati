import { requireAgent } from "@/lib/auth";
import { ownerStats, HISTORY_PERIODS } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import AgentShell from "@/components/AgentShell";
import PeriodChips from "@/components/PeriodChips";
import { Tile, SalesChart, RankList } from "@/components/StatsParts";

export const dynamic = "force-dynamic";
export const metadata = { title: "إحصائياتي — لوحة الوكيل" };

/** The agent's own statistics: only their orders, purchases and wallet (never another agent's). */
export default async function AgentStats({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const period = typeof sp?.period === "string" && (sp.period === "" || HISTORY_PERIODS[sp.period]) ? sp.period : "month";
  const s = await ownerStats(period, { agentId: agent.id });
  const label = period ? HISTORY_PERIODS[period][0] : "كل الوقت";
  return (
    <AgentShell active="stats" agent={agent}>
      <section className="panel">
        <div className="stats-head">
          <h2>📊 إحصائياتي</h2>
          <PeriodChips value={period} href={(k) => `/agent/stats?period=${k}`} />
        </div>
        <div className="stat-grid">
          <Tile label={`مشترياتي (${label})`} value={formatMoney(s.sales)} note={`${s.delivered} طلب وصلني`} tone="main" />
          <Tile label="الكروت التي اشتريتها" value={s.cards} />
          <Tile label="الشحن الذي وصلني" value={formatMoney(s.topups)} note="المبالغ التي أضافتها الإدارة لمحفظتي" />
          <Tile label="المرتجعات" value={formatMoney(s.refunds)} note={s.cancelled ? `${s.cancelled} طلب ملغي` : ""} />
        </div>
        <div className="stat-grid stat-grid-now">
          <Tile label="رصيد محفظتي الآن" value={formatMoney(s.wallets)} tone="main" />
          <Tile label="طلبات تنتظر الكود" value={s.pending} tone={s.pending ? "warn" : ""} />
          <Tile label="كل طلباتي في الفترة" value={s.orders} />
        </div>
      </section>
      <SalesChart series={s.series} unit={s.unit} label={label} what="مشترياتي" empty="لا توجد مشتريات في هذه الفترة." />
      <RankList title="🏆 الكروت التي أشتريها أكثر" rows={s.top} meta={(r) => `${r.qty} كرت`} empty="لم تشترِ أي كرت في هذه الفترة." />
    </AgentShell>
  );
}
