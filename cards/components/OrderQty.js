import { formatMoney } from "@/lib/money";

/** «× 3», or «× 2 (من 3، أُرجع 1)» when some cards were refunded. */
export function OrderQty({ o }) {
  const refunded = Number(o.refunded || 0);
  if (!refunded || o.status === "cancelled") return <span className="muted nowrap">× {o.quantity}</span>;
  return (
    <span className="muted">
      <span className="nowrap">× {o.quantity - refunded}</span> <span className="qty-note">(من {o.quantity}، أُرجع {refunded})</span>
    </span>
  );
}

/** What the agent really paid: the total minus the cards refunded (the old total struck out). */
export function OrderMoney({ o }) {
  const refunded = Number(o.refunded || 0);
  if (!refunded || o.status === "cancelled") return <b><bdi>{formatMoney(o.total)}</bdi></b>;
  const net = Number(o.total) - refunded * Number(o.unit_price);
  return (
    <span className="money-net">
      <b><bdi>{formatMoney(net)}</bdi></b>
      <s className="muted small"><bdi>{formatMoney(o.total)}</bdi></s>
    </span>
  );
}
