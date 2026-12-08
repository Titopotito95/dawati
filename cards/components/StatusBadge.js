import { STATUS_LABEL } from "@/lib/format";

/**
 * Order status; a partly delivered order shows how many codes were sent (e.g. «⏳ 1 من 4»),
 * and an order with some cards refunded gets a second small badge («↩️ استرجاع 2»).
 */
export default function StatusBadge({ o }) {
  const partial = o.status === "delivered" && o.missing > 0;
  const refunded = Number(o.refunded || 0);
  return (
    <span className="status-wrap">
      <span className={`status status-${partial ? "pending" : o.status}`}>
        {partial ? `⏳ ${o.cards - o.missing} من ${o.cards}` : STATUS_LABEL[o.status]}
      </span>
      {refunded > 0 && o.status !== "cancelled" ? (
        <span className="status status-cancelled">↩️ استرجاع {refunded}</span>
      ) : null}
    </span>
  );
}
