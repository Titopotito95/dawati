import { CATALOG } from "./catalog.js";

/**
 * Adds the ready-made cards (lib/catalog.js) that are not in the store yet, matched by name.
 * Runs once by itself on a new database; after that only when the owner presses
 * «إضافة الكروت الجاهزة», so cards the owner deleted do not come back on their own.
 */
export async function addMissingCatalog(q) {
  const have = new Set((await q.query(`select name from cs_products`)).rows.map((r) => r.name));
  let added = 0;
  for (const c of CATALOG) {
    if (have.has(c.name)) continue;
    await q.query(
      `insert into cs_products(name, category, description, price, art_brand, art_label, art_unit, sort)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [c.name, c.category, c.description, c.price, c.brand, c.label, c.unit, c.sort],
    );
    added++;
  }
  return added;
}

export async function seedOnce(q) {
  const r = await q.query(`insert into cs_flags(key) values ('catalog_seeded') on conflict do nothing returning key`);
  if (r.rows.length) await addMissingCatalog(q);
}
