// Packs the static files (.open-next/assets: CSS, JS chunks, card pictures) into the Worker
// itself, so a deploy needs no KV writes (the free plan allows only 1000 a day).
// Writes .open-next/static-embed/<n>.bin (loaded as Data modules, see wrangler.jsonc) and
// .open-next/static-files.mjs, which maps each served path to its bytes.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".open-next/assets");
const out = path.resolve(".open-next/static-embed");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    // card pictures live in KV (scripts/upload-cards.mjs), not in the Worker
    else if (!/[\\/]cards[\\/]brand-[^\\/]+\.webp$/.test(p)) files.push(p);
  }
})(root);

const lines = [];
const map = [];
files.forEach((f, i) => {
  fs.copyFileSync(f, path.join(out, `${i}.bin`));
  lines.push(`import f${i} from "./static-embed/${i}.bin";`);
  map.push(`  ${JSON.stringify("/" + path.relative(root, f).split(path.sep).join("/"))}: f${i},`);
});
fs.writeFileSync(
  path.resolve(".open-next/static-files.mjs"),
  `${lines.join("\n")}\nexport default {\n${map.join("\n")}\n};\n`,
);
const size = files.reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(`Embedded ${files.length} static files (${(size / 1024).toFixed(0)} KiB) in the Worker`);
