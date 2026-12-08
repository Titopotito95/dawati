import { redirect } from "next/navigation";
import { agentLogin } from "../actions";
import { currentAgentId } from "@/lib/auth";
import { STORE_NAME } from "@/lib/brand";
import { flash } from "@/lib/format";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export const metadata = { title: "دخول الوكلاء" };

export default async function AgentLogin({ searchParams }) {
  if (await currentAgentId()) redirect("/agent");
  const f = flash(await searchParams);
  return (
    <main className="center-page">
      <div className="panel narrow">
        <div className="logo">🎴</div>
        <h1>دخول الوكيل</h1>
        <p className="muted">{STORE_NAME}</p>
        <Flash {...f} />
        <form action={agentLogin} className="form">
          <label>اسم الوكيل
            <input name="username" required autoComplete="username" />
          </label>
          <label>الرمز (كلمة المرور)
            <input name="password" type="password" required autoComplete="current-password" dir="ltr" />
          </label>
          <SubmitButton className="btn btn-block" pendingText="جارٍ الدخول…">دخول</SubmitButton>
        </form>
        <p className="muted small">نسيت الرمز؟ تواصل مع الإدارة لتغييره.</p>
      </div>
    </main>
  );
}
