import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/format";
import OneOpen from "./OneOpen";

const ICON = {
  order: "🛒", codes: "🔑", cancel: "↩️", topup: "💵", deduct: "➖", login: "🔓",
  agent_new: "👤", agent_edit: "✏️", agent_password: "🔐", agent_on: "✅", agent_off: "⛔",
  card: "🎴", account: "⚙️",
};

/**
 * History, newest first: one short line per event; tapping it shows the details (who, the agent,
 * the balance after, the codes...). Only one line is open at a time.
 */
export default function HistoryList({ events, owner = false, moreHref }) {
  if (!events.length) return <div className="empty">لا يوجد شيء في السجل بعد</div>;
  return (
    <>
      <p className="muted small">اضغط على أي سطر لرؤية التفاصيل.</p>
      <OneOpen className="history acc-list">
        {events.map((e) => {
          const money = e.amount != null && e.kind !== "card";
          const plus = Number(e.amount) > 0;
          return (
            <details key={e.id} className={`hist hist-acc acc hist-${e.kind}`}>
              <summary className="acc-sum hist-sum">
                <span className="hist-icon" aria-hidden="true">{ICON[e.kind] || "•"}</span>
                <span className="hist-line">
                  <b>{e.message}</b>
                  <span className="muted small">
                    {formatDate(e.at)}
                    {owner && e.agent_name ? <> · {e.agent_name}</> : null}
                  </span>
                </span>
                {money ? (
                  <span className={`hist-money ${plus ? "plus" : "minus"}`}>
                    <bdi>{plus ? "+" : "−"}{formatMoney(Math.abs(Number(e.amount)))}</bdi>
                  </span>
                ) : null}
                <span className="acc-chev" aria-hidden="true">›</span>
              </summary>
              <div className="acc-body hist-more">
                <dl className="facts">
                  <dt>الوقت</dt><dd>{formatDate(e.at)}</dd>
                  <dt>من</dt><dd>{owner ? (e.actor === "owner" ? "الإدارة" : "الوكيل") : (e.actor === "owner" ? "الإدارة" : "أنت")}</dd>
                  {owner && e.agent_id ? (
                    <><dt>الوكيل</dt><dd><Link href={`/owner/history?agent=${e.agent_id}`}>{e.agent_name}</Link></dd></>
                  ) : null}
                  {money ? (
                    <><dt>المبلغ</dt><dd className={plus ? "plus" : "minus"}><bdi>{plus ? "+" : "−"}{formatMoney(Math.abs(Number(e.amount)))}</bdi></dd></>
                  ) : null}
                  {e.balance_after != null ? (
                    <><dt>{owner ? "رصيد الوكيل بعدها" : "رصيدك بعدها"}</dt><dd><bdi>{formatMoney(e.balance_after)}</bdi></dd></>
                  ) : null}
                </dl>
                {e.detail ? (
                  e.kind === "codes"
                    ? <pre className="codes hist-detail" dir="ltr">{e.detail}</pre>
                    : <p className="hist-detail small">{e.kind === "cancel" ? "السبب: " : ""}{e.detail}</p>
                ) : null}
              </div>
            </details>
          );
        })}
      </OneOpen>
      {moreHref ? <Link className="btn btn-ghost btn-block" href={moreHref}>عرض الأقدم ↓</Link> : null}
    </>
  );
}
