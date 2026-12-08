import { requireAgent } from "@/lib/auth";
import { walletHistory, HISTORY_PERIODS } from "@/lib/store";
import PeriodChips from "@/components/PeriodChips";
import { formatMoney } from "@/lib/money";
import AgentShell from "@/components/AgentShell";
import WalletTable from "@/components/WalletTable";
import WalletCard from "@/components/WalletCard";

export const dynamic = "force-dynamic";

export const metadata = { title: "محفظتي — لوحة الوكيل" };

export default async function AgentWallet({ searchParams }) {
  const agent = await requireAgent();
  const sp = await searchParams;
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const tx = await walletHistory(agent.id, 300, period || undefined);
  return (
    <AgentShell active="wallet" agent={agent}>
      <WalletCard agent={agent} label="رصيد محفظتك" />
      <p className="muted small">لشحن المحفظة ادفع للإدارة، وسيُضاف الرصيد هنا مباشرة.</p>
      <section className="panel">
        <h2>حركة المحفظة</h2>
        <PeriodChips value={period} href={(k) => (k ? `/agent/wallet?p=${k}` : "/agent/wallet")} />
        <WalletTable tx={tx} />
      </section>
    </AgentShell>
  );
}
