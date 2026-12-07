export default function Flash({ ok, err }) {
  if (!ok && !err) return null;
  return <div className={err ? "flash flash-err" : "flash flash-ok"} role="status">{err || ok}</div>;
}
