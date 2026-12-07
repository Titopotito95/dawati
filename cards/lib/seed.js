import { CATALOG, CATALOG_UPDATES, PICTURES, PICTURES_VERSION } from "./catalog.js";
import { hashPassword, ownerPasswordProblem } from "./password.js";

/**
 * Adds the ready-made cards (lib/catalog.js) that are not in the store yet, matched by name.
 * Runs once by itself on a new database; after that only when the owner presses
 * «إضافة الكروت الجاهزة», so cards the owner deleted do not come back on their own.
 */
export async function addMissingCatalog(q, only) {
  const have = new Set((await q.query(`select name from cs_products`)).rows.map((r) => r.name));
  let added = 0;
  for (const c of CATALOG) {
    if (have.has(c.name) || (only && !only.includes(c.name))) continue;
    await q.query(
      `insert into cs_products(name, category, description, price, art_brand, art_label, art_unit, sort, art_image)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [c.name, c.category, c.description, c.price, c.brand, c.label, c.unit, c.sort, c.picture],
    );
    added++;
  }
  return added;
}

const mark = async (q, key) =>
  (await q.query(`insert into cs_flags(key) values ($1) on conflict do nothing returning key`, [key])).rows.length > 0;

export async function seedOnce(q) {
  const fresh = await mark(q, "catalog_seeded");
  if (fresh) await addMissingCatalog(q);
  // New cards added to the list later: once per store (a new store already got them above).
  for (const u of CATALOG_UPDATES) {
    if ((await mark(q, u.key)) && !fresh) await addMissingCatalog(q, u.names);
  }
  // Real pictures: given to ready-made cards that have no picture uploaded by the owner.
  if (await mark(q, `pictures_v${PICTURES_VERSION}`)) {
    for (const [name, path] of Object.entries(PICTURES)) {
      await q.query(`update cs_products set art_image = $2, updated_at = now() where name = $1 and image is null`, [name, path]);
    }
  }
}

/**
 * Creates the owner account from the OWNER_EMAIL and OWNER_PASSWORD settings (Vercel →
 * Environment Variables) the first time the site starts with an empty database.
 * Only when no owner exists yet, so a password changed later in «حسابي» is never overwritten.
 */
export async function ownerFromEnv(q) {
  const email = String(process.env.OWNER_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.OWNER_PASSWORD || "");
  if (!email || !password) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error("OWNER_EMAIL is not a valid email address; owner account not created.");
    return;
  }
  const problem = ownerPasswordProblem(password);
  if (problem) {
    console.error("OWNER_PASSWORD is too weak; owner account not created.");
    return;
  }
  const exists = await q.query(`select 1 from cs_owner limit 1`);
  if (exists.rows.length) return;
  await q.query(`insert into cs_owner(email, password_hash) values ($1,$2) on conflict (email) do nothing`, [email, await hashPassword(password)]);
}
