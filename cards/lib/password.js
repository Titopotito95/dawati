import crypto from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

function scrypt(pw, salt, n, r, p) {
  return new Promise((res, rej) =>
    crypto.scrypt(String(pw).normalize("NFKC"), salt, KEYLEN, { N: n, r, p, maxmem: 256 * n * r }, (e, k) => (e ? rej(e) : res(k))),
  );
}

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const k = await scrypt(pw, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64url"), k.toString("base64url")].join("$");
}

export async function verifyPassword(pw, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, salt, hash] = parts;
  const k = await scrypt(pw, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p));
  const h = Buffer.from(hash, "base64url");
  return h.length === k.length && crypto.timingSafeEqual(h, k);
}

let dummy = null;
/** Hash of a random value: checked when the account does not exist, so timing gives nothing away. */
export function dummyHash() {
  if (!dummy) dummy = hashPassword(crypto.randomBytes(16).toString("hex"));
  return dummy;
}

export function ownerPasswordProblem(pw) {
  if (pw.length < 10) return "كلمة المرور يجب أن تكون 10 أحرف على الأقل";
  if (pw.length > 200) return "كلمة المرور طويلة جداً";
  if (!/[A-Za-z؀-ۿ]/.test(pw) || !/[0-9]/.test(pw)) return "كلمة المرور يجب أن تحتوي على حروف وأرقام";
  return null;
}

export function agentPasswordProblem(pw) {
  if (pw.length < 6) return "رمز الوكيل يجب أن يكون 6 أحرف أو أرقام على الأقل";
  if (pw.length > 100) return "رمز الوكيل طويل جداً";
  return null;
}

/** A readable random password for a new agent or a reset, e.g. "K7m4-Q2x9". */
export function generateAgentPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const pick = () => alphabet[crypto.randomInt(alphabet.length)];
  return Array.from({ length: 4 }, pick).join("") + "-" + Array.from({ length: 4 }, pick).join("");
}
