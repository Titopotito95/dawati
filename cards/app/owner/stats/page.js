import { requireOwner } from "@/lib/auth";
import { ownerStats, HISTORY_PERIODS } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import OwnerShell from "@/components/OwnerShell";
import PeriodChips from "@/components/PeriodChips";

export const dynamic = "force-dynamic";
export const metadata = { title: "الإحصائيات — لوحة الإدارة" };

const UNIT = { hour: "الساعة", day: "اليوم", week: "الأسبوع", month: "الشهر" };

function tick(t, unit) {
  const [d, time] = t.split("T");
  const [y, m, day] = d.split("-");
  if (unit === "hour") return time;
  if (unit === "month") return `${Number(m)}/${y}`;
  return `${Number(day)}/${Number(m)}`;
}

function Tile({ label, value, note, tone }) {
  return (
    <div className={`stat-tile${tone ? ` stat-${tone}` : ""}`}>
      <span className="stat-label">{label}</span>
      <b className="stat-value"><bdi>{value}</bdi></b>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  );
}

export default async function OwnerStats({ searchParams }) {
  const owner = await requireOwner();
  const sp = await searchParams;
  const period = typeof sp?.period === "string" && (sp.period === "" || HISTORY_PERIODS[sp.period]) ? sp.period : "month";
  const s = await ownerStats(period);
  const label = period ? HISTORY_PERIODS[period][0] : "كل الوقت";
  const max = Math.max(0, ...s.series.map((r) => Number(r.sales)));
  const n = s.series.length;
  const ticks = new Set([0, Math.floor((n - 1) / 2), n - 1]);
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

      <section className="panel">
        <h3 className="chart-title">المبيعات حسب {UNIT[s.unit]} · {label}</h3>
        {max === 0 ? (
          <p className="empty">لا توجد مبيعات في هذه الفترة.</p>
        ) : (
          <>
            <div className="chart" dir="ltr" role="img" aria-label={`المبيعات حسب ${UNIT[s.unit]}، الأعلى ${formatMoney(max)}`}>
              <div className="chart-grid">
                <span style={{ bottom: "100%" }}><bdi className="chart-y">{formatMoney(max)}</bdi></span>
                <span style={{ bottom: "50%" }}><bdi className="chart-y">{formatMoney(Math.round(max / 2))}</bdi></span>
                <span style={{ bottom: "0%" }}><bdi className="chart-y">0</bdi></span>
              </div>
              <div className="chart-bars" style={{ "--n": n }}>
                {s.series.map((r, i) => {
                  const v = Number(r.sales);
                  return (
                    <div key={r.t} className="chart-col" tabIndex={0}>
                      <div className={v ? "chart-bar" : "chart-bar chart-zero"} style={{ height: v ? `${Math.max(2, (v / max) * 100)}%` : "2px" }}>
                        <span className="chart-tip" dir="rtl"><b>{tick(r.t, s.unit)}</b><br /><bdi>{formatMoney(v)}</bdi> · {r.orders} طلب</span>
                      </div>
                      {ticks.has(i) ? <span className="chart-x">{tick(r.t, s.unit)}</span> : null}
                    </div>
                  );
                })}
              </div>
            </div>
            <details className="chart-table">
              <summary>عرض كجدول</summary>
              <div className="table-wrap">
                <table className="table table-center">
                  <thead><tr><th>{UNIT[s.unit]}</th><th>المبيعات</th><th>الطلبات</th></tr></thead>
                  <tbody>
                    {s.series.filter((r) => Number(r.sales) > 0).map((r) => (
                      <tr key={r.t}><td>{tick(r.t, s.unit)}</td><td className="num"><bdi>{formatMoney(r.sales)}</bdi></td><td className="num">{r.orders}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <div className="stats-two">
        <section className="panel">
          <h3>🏆 الكروت الأكثر مبيعاً</h3>
          {s.top.length === 0 ? <p className="empty">لا مبيعات بعد.</p> : (
            <ol className="rank">
              {s.top.map((t, i) => (
                <li key={t.name}>
                  <span className="rank-no">{i + 1}</span>
                  <span className="rank-name">{t.name}</span>
                  <span className="rank-meta">{t.qty} كرت</span>
                  <b className="rank-val"><bdi>{formatMoney(t.sales)}</bdi></b>
                  <span className="rank-bar" style={{ width: `${(Number(t.sales) / Number(s.top[0].sales)) * 100}%` }} />
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="panel">
          <h3>👥 أكثر الوكلاء شراءً</h3>
          {s.topAgents.length === 0 ? <p className="empty">لا مبيعات بعد.</p> : (
            <ol className="rank">
              {s.topAgents.map((a, i) => (
                <li key={a.name}>
                  <span className="rank-no">{i + 1}</span>
                  <span className="rank-name">{a.name}</span>
                  <span className="rank-meta">{a.orders} طلب</span>
                  <b className="rank-val"><bdi>{formatMoney(a.sales)}</bdi></b>
                  <span className="rank-bar" style={{ width: `${(Number(a.sales) / Number(s.topAgents[0].sales)) * 100}%` }} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </OwnerShell>
  );
}
