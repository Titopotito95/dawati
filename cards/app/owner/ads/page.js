import { requireOwner } from "@/lib/auth";
import { listAds } from "@/lib/store";
import { flash } from "@/lib/format";
import { addAd, saveAd, toggleAd, moveAdAction, removeAd } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "الإعلانات — لوحة الإدارة" };

const mb = (n) => `${(Number(n) / 1024 / 1024).toFixed(1)} ميغابايت`;

export default async function OwnerAds({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  const ads = await listAds();
  const shown = ads.filter((a) => a.active).length;
  return (
    <OwnerShell active="ads" owner={owner}>
      <Flash {...f} />
      <section className="panel">
        <h2>📺 إعلانات أعلى الموقع</h2>
        <p className="muted">
          الفيديوهات والصور التي تضيفها هنا تظهر في الشريط الكبير في أعلى الموقع، واحداً بعد الآخر.
          الفيديو يعمل وحده بدون صوت، والزائر يستطيع تشغيل الصوت.
        </p>
        <form action={addAd} className="form ad-form">
          <label>الفيديو أو الصورة
            <input name="media" type="file" required accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/webp" />
            <span className="muted small">فيديو MP4 أو MOV حتى 24 ميغابايت، أو صورة حتى 5 ميغابايت. الأفضل أن يكون عريضاً (أفقي).</span>
          </label>
          <label>العنوان (اختياري)
            <input name="title" maxLength={80} placeholder="مثلاً: عروض شدات ببجي" />
          </label>
          <label>النص الصغير تحت العنوان (اختياري)
            <input name="subtitle" maxLength={160} placeholder="مثلاً: الكود يصلك خلال دقائق" />
          </label>
          <label>نص الزر (اختياري)
            <input name="buttonText" maxLength={30} placeholder="مثلاً: تسوق الآن" />
            <span className="muted small">الزر ينزل بالزائر إلى الكروت. اتركه فارغاً إذا لا تريد زراً.</span>
          </label>
          <SubmitButton className="btn" pendingText="جارٍ رفع الإعلان… لا تغلق الصفحة">⬆️ إضافة الإعلان</SubmitButton>
        </form>
      </section>

      <section className="panel">
        <h2>الإعلانات ({ads.length}){ads.length ? <span className="muted small"> · الظاهر الآن: {shown}</span> : null}</h2>
        {ads.length === 0 ? (
          <p className="empty">لا توجد إعلانات بعد. أعلى الموقع يعرض التصميم العادي حتى تضيف إعلاناً.</p>
        ) : (
          <div className="ad-list">
            {ads.map((a, i) => (
              <div key={a.id} className={`ad-item${a.active ? "" : " ad-off"}`}>
                <div className="ad-preview">
                  {a.kind === "video"
                    ? <video src={a.media_key} muted loop playsInline autoPlay preload="metadata" />
                    : <img src={a.media_key} alt="" />}
                  <span className="ad-badge">{a.kind === "video" ? "🎬 فيديو" : "🖼 صورة"} · {mb(a.size_bytes)}</span>
                  {!a.active ? <span className="ad-badge ad-badge-off">مخفي</span> : null}
                </div>
                <form action={saveAd} className="form ad-edit">
                  <input type="hidden" name="id" value={a.id} />
                  <label>العنوان<input name="title" defaultValue={a.title} maxLength={80} /></label>
                  <label>النص الصغير<input name="subtitle" defaultValue={a.subtitle} maxLength={160} /></label>
                  <label>نص الزر<input name="buttonText" defaultValue={a.button_text} maxLength={30} /></label>
                  <SubmitButton className="btn btn-small" pendingText="…">💾 حفظ</SubmitButton>
                </form>
                <div className="ad-actions">
                  <form action={toggleAd}>
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="active" value={a.active ? "0" : "1"} />
                    <SubmitButton className="btn btn-small btn-ghost" pendingText="…">{a.active ? "🙈 إخفاء" : "👁 إظهار"}</SubmitButton>
                  </form>
                  <form action={moveAdAction}>
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="-1" />
                    <SubmitButton className="btn btn-small btn-ghost" pendingText="…" disabled={i === 0}>⬆ قبل</SubmitButton>
                  </form>
                  <form action={moveAdAction}>
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="1" />
                    <SubmitButton className="btn btn-small btn-ghost" pendingText="…" disabled={i === ads.length - 1}>⬇ بعد</SubmitButton>
                  </form>
                  <form action={removeAd}>
                    <input type="hidden" name="id" value={a.id} />
                    <SubmitButton className="btn btn-small btn-danger" pendingText="…" confirm="حذف هذا الإعلان نهائياً؟">🗑 حذف</SubmitButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </OwnerShell>
  );
}
