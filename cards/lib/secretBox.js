import crypto from "node:crypto";

/**
 * Small reversible encryption (AES-256-GCM) for the agents' login codes, so the owner can see
 * a code again and send it to an agent who lost it. Logins never use this: they check the scrypt
 * hash. The key comes from CARDS_SECRET_KEY (a Worker secret); without it nothing is stored.
 */
function key() {
  const k = process.env.CARDS_SECRET_KEY || "";
  return k.length >= 16 ? crypto.createHash("sha256").update(k).digest() : null;
}

export function canSeal() {
  return !!key();
}

export function seal(text) {
  const k = key();
  if (!k) return null;
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", k, iv);
  const body = Buffer.concat([c.update(String(text), "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), body.toString("base64")].join(":");
}

export function open(box) {
  const k = key();
  if (!k || !box) return null;
  try {
    const [v, iv, tag, body] = String(box).split(":");
    if (v !== "v1") return null;
    const d = crypto.createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(body, "base64")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
