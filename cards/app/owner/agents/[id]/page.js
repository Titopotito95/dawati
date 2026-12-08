import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getAgent, walletHistory, listOrders } from "@/lib/store";
import { formatMoney } from "@/lib/money";
import { flash, formatDate, STATUS_LABEL, TX_LABEL } from "@/lib/format";
import { isUuid } from "@/lib/actionHelpers";
import { wallet, resetAgentPassword, editAgent, toggleAgent } from "../../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import CopyButton from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function OwnerAgent({ params, searchParams }) {
  const owner = await requireOwner();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const agent = await getAgent(id);
  if (!agent) notFound();
  const sp = await searchParams;
  const f = flash(sp);
  const newPw = typeof sp?.pw === "string" ? sp.pw.slice(0, 100) : null;
  const [tx, orders] = await Promise.all([walletHistory(id, 50), listOrders({ agentId: id, limit: 30 })]);
  const loginText = `اسم الوكيل: ${agent.username}\nالرمز: ${newPw}`;

  return (
    <OwnerShell active="agents" owner={owner}>
      <Link href="/owner/agents" className="link-small">→ كل الوكلاء</Link>
      <div className="link-row">
        <Link href={`/owner/history?agent=${agent.id}`} className="link-small">📜 سجل هذا الوكيل</Link>
        <Link href={`/owner/refunds?agent=${agent.id}`} className="link-small">↩️ مرتجعاته</Link>
      </div>
      <div className="agent-head">
        <h1>{agent.username} {!agent.active ? <span className="status status-cancelled">موقوف</span> : null}</h1>
        <div className="big-balance"><span>رصيد المحفظة</span><b>{formatMoney(agent.balance)}</b></div>
      </div>
      <Flash {...f} />

      {newPw ? (
        <div className="panel highlight">
          <h2>بيانات دخول الوكيل</h2>
          <p className="muted small">أرسلها للوكيل الآن (مثلاً عبر واتساب). لن تظهر مرة أخرى بعد مغادرة الصفحة.</p>
          <pre className="codes" dir="rtl">{loginText}</pre>
          <CopyButton text={loginText} label="نسخ البيانات" />
        </div>
      ) : null}

      <div className="two-col">
        <section className="panel">
          <h2>💰 إرسال رصيد للوكيل</h2>
          <p className="muted small">عندما يدفع لك الوكيل (مثلاً 300$)، أرسل المبلغ لمحفظته من هنا.</p>
          <form action={wallet} className="form">
            <input type="hidden" name="id" value={agent.id} />
            <input type="hidden" name="kind" value="topup" />
            <label>المبلغ
              <input name="amount" required inputMode="decimal" dir="ltr" placeholder="300" />
            </label>
            <label>ملاحظة (اختياري)
              <input name="note" maxLength={200} placeholder="استلمت نقداً" />
            </label>
            <SubmitButton className="btn" confirm="تأكيد إرسال الرصيد لمحفظة الوكيل؟">إرسال الرصيد</SubmitButton>
          </form>
          <details className="sub">
            <summary>خصم من المحفظة (تصحيح خطأ)</summary>
            <form action={wallet} className="form">
              <input type="hidden" name="id" value={agent.id} />
              <input type="hidden" name="kind" value="deduct" />
              <label>المبلغ
                <input name="amount" required inputMode="decimal" dir="ltr" />
              </label>
              <label>السبب
                <input name="note" maxLength={200} />
              </label>
              <SubmitButton className="btn btn-danger" confirm="تأكيد خصم المبلغ من محفظة الوكيل؟">خصم</SubmitButton>
            </form>
          </details>
        </section>

        <section className="panel">
          <h2>🔑 تغيير رمز الوكيل</h2>
          <p className="muted small">إذا ضاع رمز الوكيل: اكتب رمزاً جديداً أو اتركه فارغاً لإنشاء رمز تلقائي. سيتم تسجيل خروجه من كل الأجهزة.</p>
          <form action={resetAgentPassword} className="form">
            <input type="hidden" name="id" value={agent.id} />
            <label>الرمز الجديد (اختياري)
              <input name="password" minLength={6} maxLength={100} dir="ltr" autoComplete="off" />
            </label>
            <SubmitButton className="btn" confirm="تغيير رمز هذا الوكيل؟">تغيير الرمز</SubmitButton>
          </form>

          <details className="sub">
            <summary>تعديل الاسم والهاتف</summary>
            <form action={editAgent} className="form">
              <input type="hidden" name="id" value={agent.id} />
              <label>اسم الوكيل
                <input name="username" defaultValue={agent.username} required minLength={2} maxLength={40} />
              </label>
              <label>الهاتف
                <input name="phone" defaultValue={agent.phone || ""} maxLength={30} dir="ltr" />
              </label>
              <SubmitButton className="btn btn-ghost">حفظ</SubmitButton>
            </form>
          </details>

          <form action={toggleAgent} className="inline-form">
            <input type="hidden" name="id" value={agent.id} />
            <input type="hidden" name="active" value={agent.active ? "0" : "1"} />
            {agent.active ? (
              <SubmitButton className="btn btn-danger btn-small" confirm="إيقاف هذا الوكيل؟ لن يستطيع الدخول أو الشراء.">إيقاف الوكيل</SubmitButton>
            ) : (
              <SubmitButton className="btn btn-small">تفعيل الوكيل</SubmitButton>
            )}
          </form>
        </section>
      </div>

      <section className="panel">
        <h2>حركة المحفظة</h2>
        {tx.length === 0 ? <div className="empty">لا توجد حركات بعد</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>التاريخ</th><th>العملية</th><th>المبلغ</th><th>الرصيد بعدها</th><th>تفاصيل</th></tr></thead>
              <tbody>
                {tx.map((t) => (
                  <tr key={t.id}>
                    <td className="small">{formatDate(t.created_at)}</td>
                    <td>{TX_LABEL[t.kind]}</td>
                    <td className={t.amount > 0 ? "plus" : "minus"} dir="ltr">{t.amount > 0 ? "+" : "−"}{formatMoney(Math.abs(t.amount))}</td>
                    <td>{formatMoney(t.balance_after)}</td>
                    <td className="small">{t.order_no ? `طلب #${t.order_no} · ` : ""}{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>آخر الطلبات</h2>
        {orders.length === 0 ? <div className="empty">لا توجد طلبات</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>الكرت</th><th>الكمية</th><th>المبلغ</th><th>الحالة</th><th>التاريخ</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.no}</td><td>{o.product_name}</td><td>{o.quantity}</td><td>{formatMoney(o.total)}</td>
                    <td><span className={`status status-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                    <td className="small">{formatDate(o.created_at)}</td>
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
