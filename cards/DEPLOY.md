# تشغيل موقع الكروت حقيقياً (Supabase + Vercel)

الموقع منفصل عن دعوتي: مشروع Vercel جديد + قاعدة بيانات Supabase جديدة. دعوتي لا تتأثر.
المدة: حوالي 10 دقائق، مرة واحدة فقط.

## 1) قاعدة البيانات في Supabase
1. ادخل https://supabase.com → **New project**.
2. الاسم: `cards` — **Database Password**: اختر كلمة مرور من **حروف إنجليزية وأرقام فقط** (بدون رموز) واحفظها عندك.
3. Region: **Central EU (Frankfurt)** (الأقرب لليبيا) → **Create new project** وانتظر دقيقتين.
4. اضغط زر **Connect** في أعلى الصفحة → تبويب **Connection String** → اختر **Transaction pooler**.
5. انسخ الرابط (يشبه `postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`)
   وضع كلمة مرور قاعدة البيانات مكان `[YOUR-PASSWORD]`.

لا تحتاج إنشاء أي جدول: الموقع ينشئ الجداول والكروت الجاهزة وحسابك وحده عند أول فتح.
كل الجداول مقفلة (Row Level Security) فلا يستطيع أحد قراءتها من خارج الموقع.

## 2) الموقع في Vercel
1. https://vercel.com → **Add New… → Project** → اختر مستودع **dawati** → **Import**.
2. **Root Directory** → **Edit** → اختر المجلد **`cards`** ← (مهم جداً، هذا ما يجعله موقعاً منفصلاً).
3. افتح **Environment Variables** وأضف:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | رابط Supabase من الخطوة 1 |
   | `OWNER_EMAIL` | بريدك الذي تدخل به لوحة المالك |
   | `OWNER_PASSWORD` | كلمة مرور لوحة المالك (8 أحرف على الأقل، حروف وأرقام) |
   | `NEXT_PUBLIC_CURRENCY` | `$` (أو `د.ل`) |
   | `NEXT_PUBLIC_STORE_NAME` | اسم متجرك (اختياري) |

4. **Deploy** وانتظر 2–3 دقائق.

## 3) الدخول
* لوحتك: `https://<اسم-المشروع>.vercel.app/owner` ← ادخل بالبريد وكلمة المرور التي وضعتها.
* الوكلاء: `https://<اسم-المشروع>.vercel.app/agent/login` ← تنشئ لهم الحسابات من لوحتك (الوكلاء).

بعد أول دخول ناجح: احذف `OWNER_PASSWORD` من Vercel (Settings → Environment Variables).
حسابك محفوظ في Supabase ولن يتأثر. لتغيير كلمة المرور لاحقاً: لوحتك ← **حسابي**.

## نسيت كلمة مرور المالك؟
أضف في Vercel المتغير `OWNER_SETUP_TOKEN` (كلمة سرية 16 حرفاً أو أكثر) → **Redeploy** →
افتح `/owner/setup` وضع بريدك وكلمة مرور جديدة.

## اسم نطاق خاص (اختياري)
Vercel → المشروع → **Settings → Domains** → مثلاً `cards.yourdomain.ly`.
