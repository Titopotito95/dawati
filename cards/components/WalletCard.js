import { formatMoney } from "@/lib/money";

/** The agent's wallet drawn as a small glass bank card: chip and balance only. */
export default function WalletCard({ agent, label = "رصيد المحفظة", small = false }) {
  return (
    <div className={small ? "wallet-card wallet-card-small" : "wallet-card"} role="img" aria-label={`${label}: ${formatMoney(agent.balance)}`}>
      <div className="wc-shine" aria-hidden="true" />
      <div className="wc-mid">
        <svg className="wc-chip-gold" viewBox="0 0 60 46" aria-hidden="true">
          <defs>
            <linearGradient id="wcg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fbe7a1" /><stop offset=".45" stopColor="#d9a93f" /><stop offset=".7" stopColor="#f2cf72" /><stop offset="1" stopColor="#b8862b" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="58" height="44" rx="9" fill="url(#wcg)" stroke="#8a6420" strokeOpacity=".55" />
          <path d="M1 16 H18 Q23 16 23 21 V25 Q23 30 18 30 H1 M59 16 H42 Q37 16 37 21 V25 Q37 30 42 30 H59 M23 1 V12 Q23 16 27 16 H33 Q37 16 37 12 V1 M23 45 V34 Q23 30 27 30 H33 Q37 30 37 34 V45"
            fill="none" stroke="#7a5418" strokeOpacity=".7" strokeWidth="1.6" />
        </svg>
        <span className="wc-wave" aria-hidden="true">)))</span>
      </div>
      <div className="wc-balance">
        <span className="wc-label">{label}</span>
        <b dir="ltr">{formatMoney(agent.balance)}</b>
      </div>
    </div>
  );
}
