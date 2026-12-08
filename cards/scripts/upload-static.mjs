// Uploads .open-next/assets/** into the Workers KV namespace bound as STATIC (id from wrangler.jsonc).
// Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. Run after `npm run cf:build`.
import fs from "node:fs";
import path from "node:path";

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const cfg = fs.readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const ns = /"binding":\s*"STATIC",\s*"id":\s*"([0-9a-f]+)"/.exec(cfg)?.[1];
if (!account || !token || !ns) throw new Error("Need CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and the STATIC KV id in wrangler.jsonc");

const root = new URL("../.open-next/assets/", import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
})(root);

const items = files.map((f) => ({ key: "/" + path.relative(root, f).split(path.sep).join("/"), value: fs.readFileSync(f).toString("base64"), base64: true }));
for (let i = 0; i < items.length; i += 100) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/storage/kv/namespaces/${ns}/bulk`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(items.slice(i, i + 100)),
  });
  const j = await r.json();
  if (!j.success) throw new Error("KV upload failed: " + JSON.stringify(j.errors));
}
console.log(`Uploaded ${items.length} static files to KV`);
