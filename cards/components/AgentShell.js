import Link from "next/link";
import { agentLogout } from "@/app/agent/actions";
import { formatMoney } from "@/lib/money";
import { STORE_NAME } from "@/lib/brand";
import SubmitButton from "./SubmitButton";

export default function AgentShell({ active, agent, children }) {
  const items = [
    ["cards", "/agent", "الكروت"],
    ["orders", "/agent/orders", "طلباتي"],
    ["wallet", "/agent/wallet", "محفظتي"],
    ["refunds", "/agent/refunds", "المرتجعات"],
    ["history", "/agent/history", "السجل"],
  ];
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo-small">🎴</span>
          <span>{STORE_NAME}</span>
        </div>
        <div className="topbar-side">
          <Link href="/agent/wallet" className="wallet-pill" title="رصيد المحفظة">
            <span className="muted small">رصيدك</span> <b>{formatMoney(agent.balance)}</b>
          </Link>
          <form action={agentLogout}>
            <SubmitButton className="btn btn-small btn-ghost" pendingText="…">خروج</SubmitButton>
          </form>
        </div>
      </header>
      <nav className="tabs">
        {items.map(([key, href, label]) => (
          <Link key={key} href={href} className={active === key ? "tab tab-on" : "tab"}>{label}</Link>
        ))}
      </nav>
      <main className="content">
        <p className="hello">مرحباً {agent.username} 👋</p>
        {children}
      </main>
    </div>
  );
}
