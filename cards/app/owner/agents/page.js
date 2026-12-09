import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listAgents } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash } from "@/lib/format";
import { addAgent } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export const metadata = { title: "الوكلاء — لوحة الإدارة" };

export default async function OwnerAgents({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  const agents = await listAgents();
  return (
    <OwnerShell active="agents" owner={owner}>
      <Flash {...f} />
      <section className="panel">
        <h2>إضافة وكيل جديد</h2>
        <form action={addAgent} className="form grid-3">
          <label>اسم الوكيل (يدخل به)
            <input name="username" required minLength={2} maxLength={40} placeholder="مثلاً: محمد طرابلس" />
          </label>
          <label>رقم الهاتف (يدخل به)
            <input name="phone" type="tel" required maxLength={30} dir="ltr" placeholder="0912345678" />
          </label>
          <label>الرمز (اتركه فارغاً لإنشاء رمز تلقائي)
            <input name="password" minLength={6} maxLength={100} dir="ltr" autoComplete="off" />
          </label>
          <SubmitButton className="btn">إضافة الوكيل</SubmitButton>
        </form>
      </section>

      <section className="panel">
        <h2>الوكلاء ({agents.length})</h2>
        {agents.length === 0 ? (
          <div className="empty">لا يوجد وكلاء بعد</div>
        ) : (
          <div className="table-wrap">
            <table className="table table-center agents-table">
              <thead>
                <tr><th>الوكيل</th><th>الهاتف</th><th>الرصيد</th><th>إجمالي المشتريات</th><th>طلبات تنتظر</th><th>الحالة</th><th></th></tr>
              </thead>
              <tbody>
                {agents.map((a) => (
                  <tr key={a.id}>
                    <td><b>{a.username}</b></td>
                    <td><bdi className="nowrap">{a.phone || "—"}</bdi></td>
                    <td><b><bdi className="nowrap">{formatMoney(a.balance)}</bdi></b></td>
                    <td><bdi className="nowrap">{formatMoney(a.spent)}</bdi></td>
                    <td>{a.pending ? <span className="badge">{a.pending}</span> : "—"}</td>
                    <td>{a.active ? <span className="status status-delivered">نشط</span> : <span className="status status-cancelled">موقوف</span>}</td>
                    <td><Link className="btn btn-small" href={`/owner/agents/${a.id}`}>إدارة / شحن</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </OwnerShell>
  );
}
