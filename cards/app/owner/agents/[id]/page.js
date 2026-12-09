import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getAgent, getAgentCode, walletHistory, listOrders, HISTORY_PERIODS } from "@/lib/store";
import PeriodChips from "@/components/PeriodChips";
import { formatMoney } from "@/lib/money";
import { flash, formatDate } from "@/lib/format";
import { isUuid } from "@/lib/actionHelpers";
import { wallet, resetAgentPassword, editAgent, toggleAgent } from "../../actions";
import OwnerShell from "@/components/OwnerShell";
import WalletTable from "@/components/WalletTable";
import WalletCard from "@/components/WalletCard";
import StatusBadge from "@/components/StatusBadge";
import { OrderQty, OrderMoney } from "@/components/OrderQty";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import CopyButton from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const agent = isUuid(id) ? await getAgent(id) : null;
  return { title: `${agent ? agent.username : "وكيل"} — لوحة الإدارة` };
}

export default async function OwnerAgent({ params, searchParams }) {
  const owner = await requireOwner();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const agent = await getAgent(id);
  if (!agent) notFound();
  const sp = await searchParams;
  const period = HISTORY_PERIODS[sp?.p] ? sp.p : "";
  const f = flash(sp);
  const newPw = typeof sp?.pw === "string" ? sp.pw.slice(0, 100) : null;
  const [tx, orders, savedCode] = await Promise.all([
    walletHistory(id, 300, period || undefined),
    listOrders({ agentId: id, limit: 30 }),
    getAgentCode(id),
  ]);
  const code = newPw || savedCode;
  const loginText = `اسم الوكيل: ${agent.username}${agent.phone ? `\nأو رقم الهاتف: ${agent.phone}` : ""}\nالرمز: ${code}\nرابط الدخول: https://cards.titosh19952.workers.dev/agent/login`;

  return (
    <OwnerShell active="agents" owner={owner}>
      <Link href="/owner/agents" className="link-small">→ كل الوكلاء</Link>
      <div className="link-row">
        <Link href={`/owner/history?agent=${agent.id}`} className="link-small">📜 سجل هذا الوكيل</Link>
        <Link href={`/owner/refunds?agent=${agent.id}`} className="link-small">↩️ مرتجعاته</Link>
      </div>
      <div className="agent-head">
        <h1>{agent.username} {!agent.active ? <span className="status status-cancelled">موقوف</span> : null}</h1>
        <WalletCard agent={agent} small />
      </div>
      <Flash {...f} />

      <section className={newPw ? "panel highlight login-box" : "panel login-box"}>
        <h2>🔐 بيانات دخول الوكيل</h2>
        {code ? (
          <>
            <div className="login-facts">
              <span className="muted">الاسم</span>
              <b>{agent.username}</b>
              <CopyButton text={agent.username} label="نسخ" />
              <span className="muted">الهاتف</span>
              {agent.phone ? <b><bdi>{agent.phone}</bdi></b> : <span className="muted small">لا يوجد رقم. أضفه من «تعديل الاسم والهاتف»</span>}
              {agent.phone ? <CopyButton text={agent.phone} label="نسخ" /> : <span />}
              <span className="muted">الرمز</span>
              <details className="reveal" open={!!newPw || undefined}>
                <summary><span className="dots">••••••</span> <span className="link-small">إظهار</span></summary>
                <code className="codes" dir="ltr">{code}</code>
              </details>
              <CopyButton text={code} label="نسخ" />
            </div>
            <CopyButton text={loginText} label="📋 نسخ الكل (الاسم + الهاتف + الرمز + الرابط) لإرساله للوكيل" />
          </>
        ) : (
          <p className="muted small">
            رمز هذا الوكيل أُنشئ قبل حفظ الرموز، فلا يمكن عرضه. غيّر الرمز مرة واحدة من «تغيير رمز الوكيل»،
            وبعدها سيظهر هنا دائماً.
          </p>
        )}
      </section>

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
        <h2 id="wallet">حركة المحفظة</h2>
        <PeriodChips value={period} href={(k) => `/owner/agents/${agent.id}${k ? `?p=${k}` : ""}#wallet`} />
        <WalletTable tx={tx} />
      </section>

      <section className="panel">
        <h2>آخر الطلبات</h2>
        {orders.length === 0 ? <div className="empty">لا توجد طلبات</div> : (
          <div className="table-wrap">
            <table className="table table-center">
              <thead><tr><th className="num">#</th><th>الكرت</th><th className="num">الكمية</th><th className="num">المبلغ</th><th>الحالة</th><th>التاريخ</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="num">{o.no}</td><td>{o.product_name}</td><td className="num"><OrderQty o={o} /></td><td className="num"><OrderMoney o={o} /></td>
                    <td><StatusBadge o={o} /></td>
                    <td className="small nowrap">{formatDate(o.created_at)}</td>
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
