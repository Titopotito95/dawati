import CopyButton from "./CopyButton";

/** The codes of an order: one row per card, each with its own copy button for the agent. */
export default function CodeList({ codes, copy = false }) {
  const list = String(codes || "").split("\n").map((c) => c.trim()).filter(Boolean);
  const many = list.length > 1;
  return (
    <div className="code-list">
      {list.map((c, i) => (
        <div key={i} className="code-row">
          {many ? <span className="code-n">كرت {i + 1}</span> : null}
          <code className="codes" dir="ltr">{c}</code>
          {copy ? <CopyButton text={c} label="نسخ" /> : null}
        </div>
      ))}
      {copy && many ? <CopyButton text={list.join("\n")} label={`نسخ الكل (${list.length})`} /> : null}
    </div>
  );
}
