import "server-only";
import { UserError } from "./store.js";

const TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX = 1.5 * 1024 * 1024;

function privateHost(host) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".internal") || h.endsWith(".local")) return true;
  if (/^(127|10|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) return true;
  return false;
}

/**
 * Downloads a card picture from a link the owner pasted (e.g. «نسخ عنوان الصورة» in Google Images).
 * Only https, only real images, at most 1.5 MB.
 */
export async function imageFromLink(raw) {
  let url;
  try {
    url = new URL(String(raw).trim());
  } catch {
    throw new UserError("رابط الصورة غير صحيح");
  }
  if (url.protocol !== "https:" || privateHost(url.hostname)) throw new UserError("الرابط يجب أن يبدأ بـ https://");
  let res;
  try {
    res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(10000), headers: { Accept: "image/*" } });
  } catch {
    throw new UserError("تعذّر تحميل الصورة من هذا الرابط");
  }
  if (!res.ok) throw new UserError("تعذّر تحميل الصورة من هذا الرابط");
  const type = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES.has(type)) throw new UserError("هذا الرابط ليس صورة. في قوقل افتح الصورة ثم «نسخ عنوان الصورة»");
  const reader = res.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX) {
      await reader.cancel().catch(() => undefined);
      throw new UserError("الصورة كبيرة، الحد الأقصى 1.5 ميغابايت");
    }
    chunks.push(value);
  }
  return { bytes: Buffer.concat(chunks.map((c) => Buffer.from(c))), type };
}
