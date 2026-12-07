import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center-page">
      <div className="panel narrow">
        <h1>الصفحة غير موجودة</h1>
        <Link className="btn" href="/">الرئيسية</Link>
      </div>
    </main>
  );
}
