import { requireOwner } from "@/lib/auth";
import { ownerStats, HISTORY_PERIODS } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import OwnerShell from "@/components/OwnerShell";
import PeriodChips from "@/components/PeriodChips";
import { Tile, SalesChart, RankList } from "@/components/StatsParts";

export const dynamic = "force-dynamic";
export const metadata = { title: "الإحصائيات — لوحة الإدارة" };

export default async function OwnerStats({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const period = typeof sp?.period === "string" && (sp.period === "" || HISTORY_PERIODS[sp.period]) ? sp.period : "month";
  const s = await ownerStats(period);
  const label = period ? HISTORY_PERIODS[period][0] : "كل الوقت";
  return (
    <OwnerShell active="stats" owner={owner}>
      <section className="panel">
        <div className="stats-head">
          <h2>📊 الإحصائيات</h2>
          <PeriodChips value={period} href={(k) => `/owner/stats?period=${k}`} />
        </div>
        <div className="stat-grid">
          <Tile label={`المبيعات (${label})`} value={formatMoney(s.sales)} note={`${s.delivered} طلب مسلَّم`} tone="main" />
          <Tile label="الكروت المباعة" value={s.cards} note={s.buyers ? `من ${s.buyers} وكيل` : ""} />
          <Tile label="شحن المحافظ" value={formatMoney(s.topups)} note="المبالغ التي أضفتها للوكلاء" />
          <Tile label="المرتجعات" value={formatMoney(s.refunds)} note={s.cancelled ? `${s.cancelled} طلب ملغي` : ""} />
        </div>
        <div className="stat-grid stat-grid-now">
          <Tile label="طلبات تنتظر الآن" value={s.pending} tone={s.pending ? "warn" : ""} />
          <Tile label="أرصدة الوكلاء الآن" value={formatMoney(s.wallets)} />
          <Tile label="الوكلاء النشطون" value={s.agents} />
        </div>
      </section>
      <SalesChart series={s.series} unit={s.unit} label={label} />
      <div className="stats-two">
        <RankList title="🏆 الكروت الأكثر مبيعاً" rows={s.top} meta={(r) => `${r.qty} كرت`} />
        <RankList title="👥 أكثر الوكلاء شراءً" rows={s.topAgents} meta={(r) => `${r.orders} طلب`} />
      </div>
    </OwnerShell>
  );
}
