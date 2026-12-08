import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/format";

const ICON = {
  order: "🛒", codes: "🔑", cancel: "↩️", topup: "💵", deduct: "➖", login: "🔓",
  agent_new: "👤", agent_edit: "✏️", agent_password: "🔐", agent_on: "✅", agent_off: "⛔",
  card: "🎴", account: "⚙️",
};

/** One line per event, newest first. `owner` shows who did it and links each agent. */
export default function HistoryList({ events, owner = false, moreHref }) {
  if (!events.length) return <div className="empty">لا يوجد شيء في السجل بعد</div>;
  return (
    <>
      <div className="history">
        {events.map((e) => (
          <div key={e.id} className={`hist hist-${e.kind}`}>
            <span className="hist-icon" aria-hidden="true">{ICON[e.kind] || "•"}</span>
            <div className="hist-body">
              <div className="hist-top">
                <b>{e.message}</b>
                {e.amount != null && e.kind !== "card" ? (
                  <span className={Number(e.amount) > 0 ? "plus" : "minus"} dir="ltr">
                    {Number(e.amount) > 0 ? "+" : "−"}{formatMoney(Math.abs(Number(e.amount)))}
                  </span>
                ) : null}
              </div>
              <div className="muted small">
                {formatDate(e.at)}
                {owner ? (
                  <>
                    {" · "}{e.actor === "owner" ? "الإدارة" : "الوكيل"}
                    {e.agent_id ? <> · <Link href={`/owner/history?agent=${e.agent_id}`}>{e.agent_name}</Link></> : null}
                  </>
                ) : (
                  <> · {e.actor === "owner" ? "من الإدارة" : "أنت"}</>
                )}
                {e.balance_after != null ? <> · الرصيد بعدها {formatMoney(e.balance_after)}</> : null}
              </div>
              {e.detail ? (
                e.kind === "codes"
                  ? <pre className="codes hist-detail" dir="ltr">{e.detail}</pre>
                  : <p className="hist-detail small">{e.detail}</p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {moreHref ? <Link className="btn btn-ghost btn-block" href={moreHref}>عرض الأقدم ↓</Link> : null}
    </>
  );
}
