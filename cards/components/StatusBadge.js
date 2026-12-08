import { STATUS_LABEL } from "@/lib/format";

/** Order status; a partly delivered order shows how many codes were sent (e.g. «⏳ 1 من 4»). */
export default function StatusBadge({ o }) {
  const partial = o.status === "delivered" && o.missing > 0;
  return (
    <span className={`status status-${partial ? "pending" : o.status}`}>
      {partial ? `⏳ ${o.quantity - o.missing} من ${o.quantity}` : STATUS_LABEL[o.status]}
    </span>
  );
}
