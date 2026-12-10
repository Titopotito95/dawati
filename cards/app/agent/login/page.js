import { redirect } from "next/navigation";
import { agentLogin } from "../actions";
import { currentAgentId } from "@/lib/auth";
import { STORE_NAME } from "@/lib/brand";
import { flash } from "@/lib/format";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import PasswordInput from "@/components/PasswordInput";

export const dynamic = "force-dynamic";

export const metadata = { title: "دخول الوكلاء" };

export default async function AgentLogin({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp?.next === "string" && /^\/agent\/buy\/[0-9a-f-]{36}$/i.test(sp.next) ? sp.next : "";
  if (await currentAgentId()) redirect(next || "/agent/orders");
  const f = flash(sp);
  return (
    <main className="center-page">
      <div className="panel narrow">
        <div className="logo">🎴</div>
        <h1>دخول الوكيل</h1>
        <p className="muted">{STORE_NAME}</p>
        <Flash {...f} />
        {next ? <p className="notice">سجّل الدخول لإكمال الشراء.</p> : null}
        <form action={agentLogin} className="form">
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <label>اسم الوكيل
            <input name="username" required autoComplete="username" />
          </label>
          <label>رقم الهاتف
            <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" dir="ltr" placeholder="09XXXXXXXX" />
          </label>
          <label>الرمز (كلمة المرور)
            <PasswordInput name="password" required autoComplete="current-password" dir="ltr" />
          </label>
          <SubmitButton className="btn btn-block" pendingText="جارٍ الدخول…">دخول</SubmitButton>
        </form>
        <p className="muted small">نسيت الرمز؟ تواصل مع الإدارة لتغييره.</p>
      </div>
    </main>
  );
}
