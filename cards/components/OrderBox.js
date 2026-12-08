/**
 * One order. `fixed`: always open (it needs the owner's action). Otherwise a closed line that
 * opens on tap; inside <OneOpen>, opening one closes the one that was open.
 */
export default function OrderBox({ o, fixed = false, open = false, head, children }) {
  const cls = `order order-${o.status}`;
  if (fixed) {
    return (
      <div className={cls}>
        <div className="order-head">{head}</div>
        {children}
      </div>
    );
  }
  return (
    <details className={`${cls} order-acc acc`} open={open || undefined}>
      <summary className="order-head acc-sum">
        {head}
        <span className="acc-chev" aria-hidden="true">›</span>
      </summary>
      <div className="acc-body">{children}</div>
    </details>
  );
}
