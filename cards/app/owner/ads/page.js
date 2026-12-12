import { requireOwner } from "@/lib/auth";
import { listAds, listProducts } from "@/lib/store";
import { families } from "@/lib/families";
import { flash } from "@/lib/format";
import { addAd, saveAd, toggleAd, moveAdAction, removeAd } from "../actions";
import OwnerShell from "@/components/OwnerShell";
import Flash from "@/components/Flash";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "الإعلانات — لوحة الإدارة" };

const mb = (n) => `${(Number(n) / 1024 / 1024).toFixed(1)} ميغابايت`;

/** The words of one ad (same boxes when adding and when editing). */
function AdFields({ ad = {}, fams }) {
  return (
    <>
      <div className="ad-grid">
        <label>العنوان الكبير
          <input name="title" defaultValue={ad.title} maxLength={80} placeholder="مثلاً: شدات ببجي" />
        </label>
        <label>اسم الزر تحت الإعلان
          <input name="tabLabel" defaultValue={ad.tab_label} maxLength={24} placeholder="مثلاً: ببجي" />
        </label>
        <label>الشارة الصغيرة
          <input name="tag" defaultValue={ad.tag ?? "متاح الآن"} maxLength={24} placeholder="مثلاً: متاح الآن / عرض خاص" />
        </label>
        <label>الكرت الذي يبيعه الإعلان
          <select name="familyKey" defaultValue={ad.family_key || ""}>
            <option value="">— بدون —</option>
            {fams.map((f) => <option key={f.key} value={f.key}>{f.title}</option>)}
          </select>
        </label>
      </div>
      <label>الجملة تحت العنوان
        <input name="subtitle" defaultValue={ad.subtitle} maxLength={160} placeholder="مثلاً: اشحن شداتك والكود يصلك بسرعة" />
      </label>
      <div className="ad-grid">
        <label>كلمات صغيرة (افصل بينها بفاصلة)
          <input name="chips" defaultValue={(ad.chips || "").split(",").filter(Boolean).join("، ")} maxLength={90} placeholder="مثلاً: PS5، Xbox، موبايل" />
        </label>
        <label>نص الزر
          <input name="buttonText" defaultValue={ad.button_text ?? "اطلب الآن"} maxLength={30} placeholder="مثلاً: اطلب الآن" />
        </label>
      </div>
    </>
  );
}

export default async function OwnerAds({ searchParams }) {
  const owner = await requireOwner();
  const f = flash(await searchParams);
  const [ads, products] = await Promise.all([listAds(), listProducts({ includeHidden: true })]);
  const fams = families(products).map((g) => ({ key: g.key, title: g.title }));
  const famTitle = Object.fromEntries(fams.map((g) => [g.key, g.title]));
  const shown = ads.filter((a) => a.active).length;
  return (
    <OwnerShell active="ads" owner={owner}>
      <Flash {...f} />
      <section className="panel">
        <h2>📺 إعلانات أعلى الموقع</h2>
        <p className="muted">
          كل إعلان صورة كبيرة أو فيديو، وعليه العنوان والسعر وزر «اطلب». تحت الإعلانات صف أزرار بأسمائها،
          والإعلانات تتبدل وحدها. اختر «الكرت الذي يبيعه الإعلان» فيظهر سعره، وزر «اطلب» يفتح الكرت للزبون.
        </p>
        <form action={addAd} className="form ad-form">
          <label>الصورة أو الفيديو
            <input name="media" type="file" required accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/webp" />
            <span className="muted small">الأفضل صورة عريضة (أفقية) فيها شخصية أو منتج على جهة واحدة، والجهة الأخرى هادئة للكتابة. صورة حتى 5 ميغابايت، أو فيديو MP4 حتى 24 ميغابايت.</span>
          </label>
          <AdFields fams={fams} />
          <SubmitButton className="btn" pendingText="جارٍ رفع الإعلان… لا تغلق الصفحة">⬆️ إضافة الإعلان</SubmitButton>
        </form>
      </section>

      <section className="panel">
        <h2>الإعلانات ({ads.length}){ads.length ? <span className="muted small"> · الظاهر الآن: {shown}</span> : null}</h2>
        {ads.length === 0 ? (
          <p className="empty">لا توجد إعلانات بعد. أعلى الموقع يعرض المشهد المتحرك حتى تضيف إعلاناً.</p>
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
                  {a.family_key ? <span className="ad-badge ad-badge-fam">🎴 {famTitle[a.family_key] || a.family_key}</span> : null}
                </div>
                <form action={saveAd} className="form ad-edit">
                  <input type="hidden" name="id" value={a.id} />
                  <AdFields ad={a} fams={fams} />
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
