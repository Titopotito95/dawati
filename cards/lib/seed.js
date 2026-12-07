import { CATALOG, CATALOG_UPDATES } from "./catalog.js";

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
      `insert into cs_products(name, category, description, price, art_brand, art_label, art_unit, sort)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [c.name, c.category, c.description, c.price, c.brand, c.label, c.unit, c.sort],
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
}
