import Link from "next/link";
import { STORE_NAME } from "@/lib/brand";

export default function Home() {
  return (
    <main className="center-page">
      <div className="panel narrow">
        <div className="logo">🎴</div>
        <h1>{STORE_NAME}</h1>
        <p className="muted">كروت شحن واشتراكات للوكلاء في ليبيا</p>
        <Link className="btn btn-block" href="/catalog">🎴 شاهد كل الكروت</Link>
        <Link className="btn btn-block btn-ghost" href="/agent/login">دخول الوكلاء</Link>
        <Link className="link-small" href="/owner/login">دخول الإدارة</Link>
      </div>
    </main>
  );
}
