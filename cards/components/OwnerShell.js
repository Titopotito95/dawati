import Link from "next/link";
import { ownerLogout } from "@/app/owner/actions";
import { countPending } from "@/lib/store";
import SubmitButton from "./SubmitButton";

export default async function OwnerShell({ active, owner, children }) {
  const pending = await countPending();
  const items = [
    ["orders", "/owner", "الطلبات"],
    ["stats", "/owner/stats", "الإحصائيات"],
    ["agents", "/owner/agents", "الوكلاء"],
    ["cards", "/owner/cards", "الكروت"],
    ["ads", "/owner/ads", "الإعلانات"],
    ["refunds", "/owner/refunds", "المرتجعات"],
    ["history", "/owner/history", "السجل"],
    ["account", "/owner/account", "حسابي"],
  ];
  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/" className="brand" title="الصفحة الرئيسية">
          <span className="logo-small">🎴</span>
          <span>لوحة الإدارة</span>
        </Link>
        <div className="topbar-side">
          <Link href="/" className="btn btn-small shop-btn" title="فتح الموقع كما يراه الناس">🏠 الصفحة الرئيسية</Link>
          <span className="muted small hide-sm">{owner.email}</span>
          <form action={ownerLogout}>
            <SubmitButton className="btn btn-small btn-ghost" pendingText="…">تسجيل الخروج</SubmitButton>
          </form>
        </div>
      </header>
      <nav className="tabs">
        {items.map(([key, href, label]) => (
          <Link key={key} href={href} className={active === key ? "tab tab-on" : "tab"}>
            {label}
            {key === "orders" && pending > 0 ? <span className="badge">{pending}</span> : null}
          </Link>
        ))}
      </nav>
      <main className="content">{children}</main>
    </div>
  );
}
