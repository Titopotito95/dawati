import { formatMoney } from "@/lib/money";
import { STORE_NAME } from "@/lib/brand";

/** A card number made from the agent's id: always the same for one agent, nothing secret in it. */
function cardNumber(id) {
  const digits = String(id || "").replace(/[^0-9a-f]/gi, "").split("").map((c) => parseInt(c, 16) % 10).join("");
  const n = (digits + "0000000000000000").slice(0, 16);
  return [n.slice(0, 4), n.slice(4, 8), n.slice(8, 12), n.slice(12, 16)];
}

/** The agent's wallet drawn as a real glass bank card, with the balance on it. */
export default function WalletCard({ agent, label = "رصيد المحفظة", small = false }) {
  const [a, , , d] = cardNumber(agent.id);
  const since = agent.created_at ? new Date(agent.created_at) : null;
  const valid = since ? `${String(since.getMonth() + 1).padStart(2, "0")}/${String(since.getFullYear() + 5).slice(2)}` : "";
  return (
    <div className={small ? "wallet-card wallet-card-small" : "wallet-card"} role="img" aria-label={`${label}: ${formatMoney(agent.balance)}`}>
      <div className="wc-shine" aria-hidden="true" />
      <div className="wc-top">
        <span className="wc-brand">{STORE_NAME}</span>
        <span className="wc-type" dir="ltr">WALLET CARD</span>
      </div>
      <div className="wc-mid">
        <span className="wc-chip" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="wc-wave" aria-hidden="true">)))</span>
      </div>
      <div className="wc-balance">
        <span className="wc-label">{label}</span>
        <b dir="ltr">{formatMoney(agent.balance)}</b>
      </div>
      <div className="wc-number" dir="ltr">{a} •••• •••• {d}</div>
      <div className="wc-bottom" dir="ltr">
        <span className="wc-holder">{agent.username}</span>
        {valid ? <span className="wc-valid"><small>VALID</small> {valid}</span> : null}
      </div>
    </div>
  );
}
