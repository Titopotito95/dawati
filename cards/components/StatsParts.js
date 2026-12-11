import { formatMoney } from "@/lib/money";

/** Pieces shared by the owner's «الإحصائيات» and the agent's «إحصائياتي». */

export const UNIT = { hour: "الساعة", day: "اليوم", week: "الأسبوع", month: "الشهر" };

export function tick(t, unit) {
  const [d, time] = t.split("T");
  const [y, m, day] = d.split("-");
  if (unit === "hour") return time;
  if (unit === "month") return `${Number(m)}/${y}`;
  return `${Number(day)}/${Number(m)}`;
}

export function Tile({ label, value, note, tone }) {
  return (
    <div className={`stat-tile${tone ? ` stat-${tone}` : ""}`}>
      <span className="stat-label">{label}</span>
      <b className="stat-value"><bdi>{value}</bdi></b>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  );
}

/** Bars over time; tap or hover a bar for its amount. `what` names the amount (المبيعات / المشتريات). */
export function SalesChart({ series, unit, label, what = "المبيعات", empty = "لا توجد مبيعات في هذه الفترة." }) {
  const max = Math.max(0, ...series.map((r) => Number(r.sales)));
  const n = series.length;
  const ticks = new Set([0, Math.floor((n - 1) / 2), n - 1]);
  return (
    <section className="panel">
      <h3 className="chart-title">{what} حسب {UNIT[unit]} · {label}</h3>
      {max === 0 ? (
        <p className="empty">{empty}</p>
      ) : (
        <>
          <div className="chart" dir="ltr" role="img" aria-label={`${what} حسب ${UNIT[unit]}، الأعلى ${formatMoney(max)}`}>
            <div className="chart-grid">
              <span style={{ bottom: "100%" }}><bdi className="chart-y">{formatMoney(max)}</bdi></span>
              <span style={{ bottom: "50%" }}><bdi className="chart-y">{formatMoney(Math.round(max / 2))}</bdi></span>
              <span style={{ bottom: "0%" }}><bdi className="chart-y">0</bdi></span>
            </div>
            <div className="chart-bars">
              {series.map((r, i) => {
                const v = Number(r.sales);
                return (
                  <div key={r.t} className="chart-col" tabIndex={0}>
                    <div className={v ? "chart-bar" : "chart-bar chart-zero"} style={{ height: v ? `${Math.max(2, (v / max) * 100)}%` : "2px" }}>
                      <span className="chart-tip" dir="rtl"><b>{tick(r.t, unit)}</b><br /><bdi>{formatMoney(v)}</bdi> · {r.orders} طلب</span>
                    </div>
                    {ticks.has(i) ? <span className="chart-x">{tick(r.t, unit)}</span> : null}
                  </div>
                );
              })}
            </div>
          </div>
          <details className="chart-table">
            <summary>عرض كجدول</summary>
            <div className="table-wrap">
              <table className="table table-center">
                <thead><tr><th>{UNIT[unit]}</th><th>{what}</th><th>الطلبات</th></tr></thead>
                <tbody>
                  {series.filter((r) => Number(r.sales) > 0).map((r) => (
                    <tr key={r.t}><td>{tick(r.t, unit)}</td><td className="num"><bdi>{formatMoney(r.sales)}</bdi></td><td className="num">{r.orders}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}

/** A ranked list: [{ name, sales, qty | orders }], with a thin bar for each row's share of the first. */
export function RankList({ title, rows, meta, empty = "لا مبيعات بعد." }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {rows.length === 0 ? <p className="empty">{empty}</p> : (
        <ol className="rank">
          {rows.map((r, i) => (
            <li key={r.name}>
              <span className="rank-no">{i + 1}</span>
              <span className="rank-name">{r.name}</span>
              <span className="rank-meta">{meta(r)}</span>
              <b className="rank-val"><bdi>{formatMoney(r.sales)}</bdi></b>
              <span className="rank-bar" style={{ width: `${(Number(r.sales) / Number(rows[0].sales || 1)) * 100}%` }} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
