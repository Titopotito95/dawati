# موقع الكروت على Cloudflare + Supabase

الموقع منفصل عن دعوتي: Worker على Cloudflare اسمه `cards` + مشروع Supabase اسمه **Cards**. دعوتي لا تتأثر.

* لوحة المالك: https://cards.titosh19952.workers.dev/owner/login
* لوحة الوكلاء: https://cards.titosh19952.workers.dev/agent/login

## كيف يعمل
* قاعدة البيانات: مشروع Supabase **Cards**، داخل schema اسمه `cards`، بمستخدم خاص `cards_app`
  لا يملك صلاحية على أي شيء آخر. كل الجداول مقفلة (Row Level Security).
* الجداول والكروت الجاهزة تُنشأ وحدها عند أول فتح للموقع.
* الملفات الثابتة (CSS والصور) محفوظة في Cloudflare KV (`cards-static`) ويقدمها `cf-entry.mjs`.

## أسرار الـ Worker (Cloudflare → Workers → cards → Settings → Variables and Secrets)
| الاسم | المعنى |
|---|---|
| `DATABASE_URL` | رابط Supabase (Transaction pooler، المنفذ 6543، المستخدم `cards_app.<project-ref>`) |
| `OWNER_SETUP_TOKEN` | فقط عند إنشاء أو استعادة حساب المالك من `/owner/setup`، ثم احذفه |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | اختياري: إشعار تيليجرام لكل طلب جديد |

## إعادة النشر بعد أي تعديل
```
cd cards
npm run cf:deploy     # build + رفع الملفات الثابتة إلى KV + wrangler deploy
```
يحتاج `CLOUDFLARE_API_TOKEN` و `CLOUDFLARE_ACCOUNT_ID`.

## نسيت كلمة مرور المالك؟
أضف السر `OWNER_SETUP_TOKEN` (16 حرفاً أو أكثر) → افتح `/owner/setup` → ضع الرمز وبريدك وكلمة مرور جديدة → احذف السر.

## ملاحظة أمان مهمة
شهادة TLS الخاصة بقاعدة Supabase موقّعة من جهة Supabase نفسها، وCloudflare Workers لا تقبلها مباشرة،
لذلك الاتصال بين الـ Worker وSupabase حالياً **غير مشفّر** (`sslmode=disable`). الحل الصحيح هو
**Cloudflare Hyperdrive** (يتصل بـ Supabase بتشفير): يحتاج إضافة صلاحية *Hyperdrive: Edit* لمفتاح Cloudflare API.
