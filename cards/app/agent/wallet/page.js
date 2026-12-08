import { requireAgent } from "@/lib/auth";
import { walletHistory } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import AgentShell from "@/components/AgentShell";
import WalletTable from "@/components/WalletTable";

export const dynamic = "force-dynamic";

export default async function AgentWallet() {
  const agent = await requireAgent();
  const tx = await walletHistory(agent.id, 200);
  return (
    <AgentShell active="wallet" agent={agent}>
      <div className="big-balance solo"><span>رصيد محفظتك</span><b>{formatMoney(agent.balance)}</b></div>
      <p className="muted small">لشحن المحفظة ادفع للإدارة، وسيُضاف الرصيد هنا مباشرة.</p>
      <section className="panel">
        <h2>حركة المحفظة</h2>
        <WalletTable tx={tx} />
      </section>
    </AgentShell>
  );
}
