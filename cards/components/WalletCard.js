import { formatMoney } from "@/lib/money";

/** The agent's wallet drawn as a small glass bank card: chip and balance only. */
export default function WalletCard({ agent, label = "رصيد المحفظة", small = false }) {
  return (
    <div className={small ? "wallet-card wallet-card-small" : "wallet-card"} role="img" aria-label={`${label}: ${formatMoney(agent.balance)}`}>
      <div className="wc-shine" aria-hidden="true" />
      <div className="wc-mid">
        <span className="wc-chip" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="wc-wave" aria-hidden="true">)))</span>
      </div>
      <div className="wc-balance">
        <span className="wc-label">{label}</span>
        <b dir="ltr">{formatMoney(agent.balance)}</b>
      </div>
    </div>
  );
}
