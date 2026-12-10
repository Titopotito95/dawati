import Link from "next/link";
import { redirect } from "next/navigation";
import { ownerLogin } from "../actions";
import { currentOwnerId } from "@/lib/auth";
import { ownerExists } from "@/lib/store";
import { flash } from "@/lib/format";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import PasswordInput from "@/components/PasswordInput";

export const dynamic = "force-dynamic";

export const metadata = { title: "دخول الإدارة" };

export default async function OwnerLogin({ searchParams }) {
  if (await currentOwnerId()) redirect("/owner");
  const f = flash(await searchParams);
  const exists = await ownerExists();
  return (
    <main className="center-page">
      <div className="panel narrow">
        <div className="logo">🔐</div>
        <h1>دخول الإدارة</h1>
        <Flash {...f} />
        {!exists ? (
          <p className="notice">لم يتم إنشاء حساب المالك بعد. <Link href="/owner/setup">إنشاء الحساب الآن</Link></p>
        ) : null}
        <form action={ownerLogin} className="form">
          <label>البريد الإلكتروني
            <input name="email" type="email" required autoComplete="username" dir="ltr" />
          </label>
          <label>كلمة المرور
            <PasswordInput name="password" required autoComplete="current-password" dir="ltr" />
          </label>
          <SubmitButton className="btn btn-block" pendingText="جارٍ الدخول…">دخول</SubmitButton>
        </form>
        <Link className="link-small" href="/owner/setup">نسيت كلمة المرور؟</Link>
      </div>
    </main>
  );
}
