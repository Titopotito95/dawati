// Uploads the card pictures (public/cards/brand-*.webp) to the Workers KV namespace bound as STATIC,
// so they are not packed into the Worker (which has a size limit). cf-entry.mjs serves /cards/… from KV.
// Usage: node scripts/upload-cards.mjs            → only pictures changed since the last upload
//        node scripts/upload-cards.mjs --all      → every picture
// Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. Keeps .cards-uploaded.json (hashes) to skip unchanged ones,
// since the free plan allows 1000 KV writes a day.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const cfg = fs.readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const ns = /"binding":\s*"STATIC",\s*"id":\s*"([0-9a-f]+)"/.exec(cfg)?.[1];
if (!account || !token || !ns) throw new Error("Need CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and the STATIC KV id in wrangler.jsonc");

const dir = new URL("../public/cards/", import.meta.url).pathname;
const stateFile = new URL("../.cards-uploaded.json", import.meta.url).pathname;
const done = !process.argv.includes("--all") && fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, "utf8")) : {};

// The version each picture is linked with (lib/cardImage.js: "/cards/brand-x.webp?v=6").
const versions = {};
const ci = fs.readFileSync(new URL("../lib/cardImage.js", import.meta.url), "utf8");
for (const m of ci.matchAll(/\/cards\/(brand-[a-z0-9-]+\.webp)\?v=(\d+)/g)) versions[m[1]] = m[2];

const items = [];
const hashes = { ...done };
for (const f of fs.readdirSync(dir).filter((n) => n.startsWith("brand-") && n.endsWith(".webp")).sort()) {
  const buf = fs.readFileSync(path.join(dir, f));
  const h = crypto.createHash("sha256").update(buf).digest("hex");
  const v = versions[f];
  const stamp = `${h}@${v || ""}`;
  if (done[f] === stamp) continue;
  items.push({ key: `/cards/${f}`, value: buf.toString("base64"), base64: true });
  if (v) items.push({ key: `/cards/${f}?v=${v}`, value: buf.toString("base64"), base64: true });
  hashes[f] = stamp;
}
for (let i = 0; i < items.length; i += 50) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/storage/kv/namespaces/${ns}/bulk`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(items.slice(i, i + 50)),
  });
  const j = await r.json();
  if (!j.success) throw new Error("KV upload failed: " + JSON.stringify(j.errors));
}
fs.writeFileSync(stateFile, JSON.stringify(hashes, null, 1));
console.log(`Uploaded ${items.length} card picture entries to KV`);
