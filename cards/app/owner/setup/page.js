import Link from "next/link";
import { ownerSetup } from "../actions";
import { ownerExists } from "@/lib/store";
import { flash } from "@/lib/format";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import PasswordInput from "@/components/PasswordInput";

export const dynamic = "force-dynamic";

export const metadata = { title: "إعداد حساب الإدارة" };

export default async function OwnerSetup({ searchParams }) {
  const f = flash(await searchParams);
  const exists = await ownerExists();
  const enabled = (process.env.OWNER_SETUP_TOKEN || "").length >= 16;
  return (
    <main className="center-page">
      <div className="panel narrow">
        <div className="logo">🛠️</div>
        <h1>{exists ? "استعادة حساب المالك" : "إنشاء حساب المالك"}</h1>
        <p className="muted small">
          {exists
            ? "إذا نسيت كلمة المرور: أدخل رمز الإعداد (OWNER_SETUP_TOKEN) ثم بريدك وكلمة مرور جديدة."
            : "أدخل رمز الإعداد (OWNER_SETUP_TOKEN) الموجود في إعدادات الاستضافة، ثم بريدك الإلكتروني وكلمة المرور."}
        </p>
        <Flash {...f} />
        {!enabled ? (
          <p className="notice">
            هذه الصفحة مقفلة. لفتحها أضف المتغير <code>OWNER_SETUP_TOKEN</code> (16 حرفاً على الأقل) في إعدادات الاستضافة ثم أعد النشر.
          </p>
        ) : (
          <form action={ownerSetup} className="form">
            <label>رمز الإعداد
              <PasswordInput name="token" required dir="ltr" autoComplete="off" />
            </label>
            <label>البريد الإلكتروني
              <input name="email" type="email" required dir="ltr" autoComplete="username" />
            </label>
            <label>كلمة المرور (8 أحرف على الأقل، حروف وأرقام)
              <PasswordInput name="password" required minLength={8} dir="ltr" autoComplete="new-password" />
            </label>
            <label>تأكيد كلمة المرور
              <PasswordInput name="password2" required minLength={8} dir="ltr" autoComplete="new-password" />
            </label>
            <SubmitButton className="btn btn-block">حفظ</SubmitButton>
          </form>
        )}
        <Link className="link-small" href="/owner/login">العودة لتسجيل الدخول</Link>
      </div>
    </main>
  );
}
