import { requireOwner } from "@/lib/auth";
import { flash } from "@/lib/format";
import { changeOwnerAccount } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";
import PasswordInput from "@/components/PasswordInput";

export const dynamic = "force-dynamic";

export const metadata = { title: "حسابي — لوحة الإدارة" };

export default async function OwnerAccount({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  return (
    <OwnerShell active="account" owner={owner}>
      <Flash {...f} />
      <section className="panel narrow-panel">
        <h2>حسابي</h2>
        <form action={changeOwnerAccount} className="form">
          <label>البريد الإلكتروني
            <input name="email" type="email" required defaultValue={owner.email} dir="ltr" autoComplete="username" />
          </label>
          <label>كلمة مرور جديدة (اتركها فارغة إن لم ترد تغييرها)
            <PasswordInput name="newPassword" minLength={8} dir="ltr" autoComplete="new-password" />
          </label>
          <label>تأكيد كلمة المرور الجديدة
            <PasswordInput name="newPassword2" minLength={8} dir="ltr" autoComplete="new-password" />
          </label>
          <label>كلمة المرور الحالية (مطلوبة للحفظ)
            <PasswordInput name="currentPassword" required dir="ltr" autoComplete="current-password" />
          </label>
          <SubmitButton className="btn">حفظ</SubmitButton>
        </form>
      </section>
    </OwnerShell>
  );
}
