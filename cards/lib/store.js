import { getDb } from "./db.js";
import { addMissingCatalog } from "./seed.js";
import { cardSvg } from "./cardArt.js";
import { hashPassword, verifyPassword, dummyHash, agentPasswordProblem, ownerPasswordProblem } from "./password.js";

/**
 * Business rules of the card store. Everything that moves money runs in one database
 * transaction, and the wallet can never go below zero (checked in SQL and by a constraint).
 */

/** An error whose message is safe to show to the user (Arabic). */
export class UserError extends Error {}

// ---------------------------------------------------------------- helpers

export function normalizeEmail(s) {
  return String(s || "").trim().toLowerCase();
}

export function validEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 200;
}

/** "  Ahmed   Ali " → "Ahmed Ali" (display) and "ahmed ali" (unique login key). */
export function cleanUsername(s) {
  return String(s || "").normalize("NFKC").trim().replace(/\s+/g, " ");
}
export function usernameKey(s) {
  return cleanUsername(s).toLowerCase();
}

function clip(s, n) {
  return String(s ?? "").trim().slice(0, n);
}

// ---------------------------------------------------------------- login throttling

const MAX_FAILURES = 8;
const WINDOW = "15 minutes";

export async function tooManyFailures(key) {
  const db = await getDb();
  const r = await db.query(`select count(*)::int as n from cs_login_failures where key = $1 and at > now() - interval '${WINDOW}'`, [key]);
  return r.rows[0].n >= MAX_FAILURES;
}

export async function recordFailure(key) {
  const db = await getDb();
  await db.query(`insert into cs_login_failures(key) values ($1)`, [key]);
  await db.query(`delete from cs_login_failures where at < now() - interval '1 day'`);
}

export async function clearFailures(key) {
  const db = await getDb();
  await db.query(`delete from cs_login_failures where key = $1`, [key]);
}

// ---------------------------------------------------------------- owner

export async function ownerExists() {
  const db = await getDb();
  const r = await db.query(`select 1 from cs_owner limit 1`);
  return r.rows.length > 0;
}

/** First-time setup, or recovery of a lost owner password (both need OWNER_SETUP_TOKEN). */
export async function setupOwner(email, password) {
  email = normalizeEmail(email);
  if (!validEmail(email)) throw new UserError("البريد الإلكتروني غير صحيح");
  const problem = ownerPasswordProblem(password);
  if (problem) throw new UserError(problem);
  const hash = await hashPassword(password);
  const db = await getDb();
  return db.tx(async (q) => {
    const existing = await q.query(`select id from cs_owner limit 1 for update`);
    if (existing.rows[0]) {
      await q.query(`update cs_owner set email = $1, password_hash = $2, updated_at = now() where id = $3`, [email, hash, existing.rows[0].id]);
      await q.query(`delete from cs_sessions where role = 'owner'`);
      return existing.rows[0].id;
    }
    const r = await q.query(`insert into cs_owner(email, password_hash) values ($1,$2) returning id`, [email, hash]);
    return r.rows[0].id;
  });
}

export async function checkOwnerLogin(email, password) {
  const db = await getDb();
  const r = await db.query(`select id, password_hash from cs_owner where email = $1`, [normalizeEmail(email)]);
  const row = r.rows[0];
  const ok = await verifyPassword(password, row ? row.password_hash : await dummyHash());
  return row && ok ? row.id : null;
}

export async function getOwner(id) {
  const db = await getDb();
  const r = await db.query(`select id, email from cs_owner where id = $1`, [id]);
  return r.rows[0] || null;
}

export async function changeOwnerCredentials(ownerId, { currentPassword, email, newPassword }) {
  const db = await getDb();
  const r = await db.query(`select password_hash from cs_owner where id = $1`, [ownerId]);
  if (!r.rows[0] || !(await verifyPassword(currentPassword, r.rows[0].password_hash))) {
    throw new UserError("كلمة المرور الحالية غير صحيحة");
  }
  email = normalizeEmail(email);
  if (!validEmail(email)) throw new UserError("البريد الإلكتروني غير صحيح");
  let hash = null;
  if (newPassword) {
    const problem = ownerPasswordProblem(newPassword);
    if (problem) throw new UserError(problem);
    hash = await hashPassword(newPassword);
  }
  await db.query(`update cs_owner set email = $2, password_hash = coalesce($3, password_hash), updated_at = now() where id = $1`, [ownerId, email, hash]);
}

// ---------------------------------------------------------------- agents

export async function createAgent({ username, phone, password }) {
  const name = cleanUsername(username);
  if (name.length < 2 || name.length > 40) throw new UserError("اسم الوكيل يجب أن يكون بين 2 و 40 حرفاً");
  const problem = agentPasswordProblem(password);
  if (problem) throw new UserError(problem);
  const db = await getDb();
  const hash = await hashPassword(password);
  const r = await db.query(
    `insert into cs_agents(username, username_key, phone, password_hash) values ($1,$2,$3,$4)
     on conflict (username_key) do nothing returning id`,
    [name, usernameKey(name), clip(phone, 30), hash],
  );
  if (!r.rows[0]) throw new UserError("يوجد وكيل بنفس الاسم، اختر اسماً آخر");
  return r.rows[0].id;
}

export async function listAgents() {
  const db = await getDb();
  const r = await db.query(
    `select a.id, a.username, a.phone, a.balance, a.active, a.created_at,
            (select count(*)::int from cs_orders o where o.agent_id = a.id and o.status = 'pending') as pending,
            (select coalesce(sum(o.total),0)::bigint from cs_orders o where o.agent_id = a.id and o.status <> 'cancelled') as spent
       from cs_agents a order by a.created_at desc`,
  );
  return r.rows;
}

export async function getAgent(id) {
  const db = await getDb();
  const r = await db.query(`select id, username, phone, balance, active, created_at from cs_agents where id = $1`, [id]);
  return r.rows[0] || null;
}

export async function checkAgentLogin(username, password) {
  const db = await getDb();
  const r = await db.query(`select id, password_hash, active from cs_agents where username_key = $1`, [usernameKey(username)]);
  const row = r.rows[0];
  const ok = await verifyPassword(password, row ? row.password_hash : await dummyHash());
  if (!row || !ok) return { ok: false };
  if (!row.active) return { ok: false, disabled: true };
  return { ok: true, id: row.id };
}

/** Owner sets a new password for an agent (lost password). Logs the agent out everywhere. */
export async function setAgentPassword(agentId, password) {
  const problem = agentPasswordProblem(password);
  if (problem) throw new UserError(problem);
  const db = await getDb();
  const hash = await hashPassword(password);
  await db.tx(async (q) => {
    const r = await q.query(`update cs_agents set password_hash = $2 where id = $1 returning id`, [agentId, hash]);
    if (!r.rows[0]) throw new UserError("الوكيل غير موجود");
    await q.query(`delete from cs_sessions where role = 'agent' and subject_id = $1`, [agentId]);
  });
}

export async function updateAgent(agentId, { username, phone }) {
  const name = cleanUsername(username);
  if (name.length < 2 || name.length > 40) throw new UserError("اسم الوكيل يجب أن يكون بين 2 و 40 حرفاً");
  const db = await getDb();
  const clash = await db.query(`select 1 from cs_agents where username_key = $1 and id <> $2`, [usernameKey(name), agentId]);
  if (clash.rows[0]) throw new UserError("يوجد وكيل بنفس الاسم، اختر اسماً آخر");
  await db.query(`update cs_agents set username = $2, username_key = $3, phone = $4 where id = $1`, [agentId, name, usernameKey(name), clip(phone, 30)]);
}

export async function setAgentActive(agentId, active) {
  const db = await getDb();
  await db.tx(async (q) => {
    await q.query(`update cs_agents set active = $2 where id = $1`, [agentId, !!active]);
    if (!active) await q.query(`delete from cs_sessions where role = 'agent' and subject_id = $1`, [agentId]);
  });
}

// ---------------------------------------------------------------- wallet

/** Owner sends money to an agent's wallet (agent paid cash) or takes it back (correction). */
export async function adjustWallet(agentId, cents, kind, note) {
  if (!Number.isInteger(cents) || cents <= 0) throw new UserError("المبلغ غير صحيح");
  if (kind !== "topup" && kind !== "deduct") throw new UserError("عملية غير معروفة");
  const db = await getDb();
  return db.tx(async (q) => {
    const delta = kind === "topup" ? cents : -cents;
    const r = await q.query(
      `update cs_agents set balance = balance + $2 where id = $1 and balance + $2 >= 0 returning balance`,
      [agentId, delta],
    );
    if (!r.rows[0]) {
      const exists = await q.query(`select 1 from cs_agents where id = $1`, [agentId]);
      throw new UserError(exists.rows[0] ? "رصيد الوكيل أقل من المبلغ المطلوب خصمه" : "الوكيل غير موجود");
    }
    await q.query(
      `insert into cs_wallet_tx(agent_id, amount, balance_after, kind, note) values ($1,$2,$3,$4,$5)`,
      [agentId, delta, r.rows[0].balance, kind, clip(note, 200)],
    );
    return r.rows[0].balance;
  });
}

export async function walletHistory(agentId, limit = 100) {
  const db = await getDb();
  const r = await db.query(
    `select t.id, t.amount, t.balance_after, t.kind, t.note, t.created_at, o.no as order_no
       from cs_wallet_tx t left join cs_orders o on o.id = t.order_id
      where t.agent_id = $1 order by t.created_at desc, t.id limit $2`,
    [agentId, limit],
  );
  return r.rows;
}

// ---------------------------------------------------------------- products (cards)

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_IMAGE = 1.5 * 1024 * 1024;

export function checkImage(file) {
  if (!file || typeof file === "string" || !file.size) return null;
  if (!IMAGE_TYPES.has(file.type)) throw new UserError("الصورة يجب أن تكون PNG أو JPG أو WEBP");
  if (file.size > MAX_IMAGE) throw new UserError("حجم الصورة كبير، الحد الأقصى 1.5 ميغابايت");
  return file;
}

export async function createProduct({ name, category, description, price, image }) {
  name = clip(name, 80);
  if (name.length < 2) throw new UserError("اكتب اسم الكرت");
  if (!Number.isInteger(price) || price <= 0) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  const r = await db.query(
    `insert into cs_products(name, category, description, price, image, image_type) values ($1,$2,$3,$4,$5,$6) returning id`,
    [name, clip(category, 40), clip(description, 500), price, image ? image.bytes : null, image ? image.type : null],
  );
  return r.rows[0].id;
}

export async function updateProduct(id, { name, category, description, price, image }) {
  name = clip(name, 80);
  if (name.length < 2) throw new UserError("اكتب اسم الكرت");
  if (!Number.isInteger(price) || price <= 0) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  await db.query(
    `update cs_products set name = $2, category = $3, description = $4, price = $5,
            image = case when $6::bytea is null then image else $6::bytea end,
            image_type = coalesce($7, image_type),
            art_image = case when $6::bytea is null then art_image end, updated_at = now()
      where id = $1`,
    [id, name, clip(category, 40), clip(description, 500), price, image ? image.bytes : null, image ? image.type : null],
  );
}

/** Same picture on every card of one company (e.g. all Libyana cards). Returns how many. */
export async function setBrandImage(brand, image) {
  if (!brand || !image) return 0;
  const db = await getDb();
  const r = await db.query(
    `update cs_products set image = $2, image_type = $3, art_image = null, updated_at = now() where art_brand = $1`,
    [brand, image.bytes, image.type],
  );
  return r.rowCount;
}

/** Quick price change from the owner's card grid. */
export async function setProductPrice(id, price) {
  if (!Number.isInteger(price) || price <= 0) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  const r = await db.query(`update cs_products set price = $2, updated_at = now() where id = $1 returning id`, [id, price]);
  if (!r.rows[0]) throw new UserError("الكرت غير موجود");
}

export async function setProductActive(id, active) {
  const db = await getDb();
  await db.query(`update cs_products set active = $2, updated_at = now() where id = $1`, [id, !!active]);
}

/** Delete a card. Past orders keep the card's name and price (they store a copy). */
export async function deleteProduct(id) {
  const db = await getDb();
  await db.query(`delete from cs_products where id = $1`, [id]);
}

export async function listProducts({ includeHidden = false } = {}) {
  const db = await getDb();
  const r = await db.query(
    `select id, name, category, description, price, active, (image is not null or art_brand is not null or art_image is not null) as has_image,
            case when image is null then art_image end as picture, art_brand,
            extract(epoch from updated_at)::bigint as v
       from cs_products ${includeHidden ? "" : "where active"}
      order by sort, created_at desc`,
  );
  return r.rows;
}

export async function getProduct(id) {
  const db = await getDb();
  const r = await db.query(
    `select id, name, category, description, price, active, (image is not null or art_brand is not null or art_image is not null) as has_image,
            case when image is null then art_image end as picture, art_brand,
            extract(epoch from updated_at)::bigint as v
       from cs_products where id = $1`,
    [id],
  );
  return r.rows[0] || null;
}

/** The uploaded picture, or else the drawn card picture (SVG) of a ready-made card. */
export async function getProductImage(id) {
  const db = await getDb();
  const r = await db.query(`select image, image_type, art_brand, art_label, art_unit from cs_products where id = $1`, [id]);
  const row = r.rows[0];
  if (!row) return null;
  if (row.image) return { body: Buffer.from(row.image), type: row.image_type || "application/octet-stream" };
  if (row.art_brand) return { body: Buffer.from(cardSvg(row.art_brand, row.art_label, row.art_unit)), type: "image/svg+xml" };
  return null;
}

/** Delete several cards at once. */
export async function deleteProducts(ids) {
  const list = (ids || []).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  if (!list.length) throw new UserError("اختر كرتاً واحداً على الأقل");
  const db = await getDb();
  const r = await db.query(`delete from cs_products where id = any($1::uuid[])`, [list]);
  return r.rowCount;
}

/** Delete every card in one section (category). */
export async function deleteCategory(category) {
  const db = await getDb();
  const r = await db.query(`delete from cs_products where category = $1`, [String(category)]);
  return r.rowCount;
}

/** Bring back the ready-made Libya cards that are missing (deleted ones come back). */
export async function restoreCatalog() {
  const db = await getDb();
  return db.tx((q) => addMissingCatalog(q));
}

// ---------------------------------------------------------------- orders

/**
 * The agent confirms a purchase: in one transaction the order is created and the price is
 * taken from the agent's wallet. The same idempotencyKey can never buy twice (double tap).
 */
export async function placeOrder({ agentId, productId, quantity, note, idempotencyKey }) {
  quantity = Number(quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new UserError("الكمية يجب أن تكون بين 1 و 100");
  if (!idempotencyKey || String(idempotencyKey).length > 100) throw new UserError("أعد فتح صفحة الشراء");
  const db = await getDb();
  return db.tx(async (q) => {
    const p = (await q.query(`select id, name, price, active from cs_products where id = $1`, [productId])).rows[0];
    if (!p || !p.active) throw new UserError("هذا الكرت غير متوفر حالياً");
    const total = Number(p.price) * quantity;
    const ins = await q.query(
      `insert into cs_orders(agent_id, product_id, product_name, unit_price, quantity, total, agent_note, idempotency_key)
       values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (idempotency_key) do nothing returning id, no`,
      [agentId, p.id, p.name, p.price, quantity, total, clip(note, 300), String(idempotencyKey)],
    );
    if (!ins.rows[0]) {
      const prev = await q.query(`select id, no from cs_orders where idempotency_key = $1 and agent_id = $2`, [String(idempotencyKey), agentId]);
      if (!prev.rows[0]) throw new UserError("أعد فتح صفحة الشراء");
      return { ...prev.rows[0], duplicate: true };
    }
    const bal = await q.query(
      `update cs_agents set balance = balance - $2 where id = $1 and active and balance >= $2 returning balance`,
      [agentId, total],
    );
    if (!bal.rows[0]) throw new UserError("رصيدك غير كافٍ لهذا الطلب. تواصل مع الإدارة لشحن محفظتك");
    await q.query(
      `insert into cs_wallet_tx(agent_id, amount, balance_after, kind, order_id, note) values ($1,$2,$3,'purchase',$4,$5)`,
      [agentId, -total, bal.rows[0].balance, ins.rows[0].id, `${p.name} × ${quantity}`],
    );
    return { id: ins.rows[0].id, no: ins.rows[0].no, total, balance: bal.rows[0].balance, productName: p.name, quantity };
  });
}

/**
 * Owner delivers the card codes to the agent: one code for each card of the order
 * (an array, or one text with a code per line).
 */
export async function deliverOrder(orderId, codes, ownerNote) {
  const list = (Array.isArray(codes) ? codes : String(codes || "").split("\n")).map((c) => String(c ?? "").trim());
  if (list.some((c) => c.length > 500)) throw new UserError("الكود طويل جداً");
  const filled = list.filter(Boolean);
  if (!filled.length) throw new UserError("اكتب كود الكرت قبل التسليم");
  const db = await getDb();
  const o = (await db.query(`select quantity, status from cs_orders where id = $1`, [orderId])).rows[0];
  if (!o || o.status !== "pending") throw new UserError("هذا الطلب تمت معالجته مسبقاً");
  if (filled.length !== Number(o.quantity) || (Array.isArray(codes) && filled.length !== list.length)) {
    throw new UserError(`هذا الطلب فيه ${o.quantity} كروت: اكتب كوداً لكل كرت (${o.quantity} أكواد)`);
  }
  const r = await db.query(
    `update cs_orders set status = 'delivered', codes = $2, owner_note = $3, handled_at = now()
      where id = $1 and status = 'pending' returning id`,
    [orderId, filled.join("\n"), clip(ownerNote, 300)],
  );
  if (!r.rows[0]) throw new UserError("هذا الطلب تمت معالجته مسبقاً");
}

/** Owner completes or corrects the codes of an order already delivered: one code for each card. */
export async function saveOrderCodes(orderId, codes) {
  const list = (codes || []).map((c) => String(c ?? "").trim());
  if (list.some((c) => c.length > 500)) throw new UserError("الكود طويل جداً");
  const db = await getDb();
  const o = (await db.query(`select quantity, status from cs_orders where id = $1`, [orderId])).rows[0];
  if (!o || o.status !== "delivered") throw new UserError("هذا الطلب ليس طلباً مسلّماً");
  if (list.length !== Number(o.quantity) || list.some((c) => !c)) {
    throw new UserError(`هذا الطلب فيه ${o.quantity} كروت: اكتب كوداً لكل كرت (${o.quantity} أكواد)`);
  }
  await db.query(`update cs_orders set codes = $2, handled_at = now() where id = $1 and status = 'delivered'`, [orderId, list.join("\n")]);
}

/** Owner cancels a pending order: the full amount goes back to the agent's wallet. */
export async function cancelOrder(orderId, ownerNote) {
  const db = await getDb();
  return db.tx(async (q) => {
    const o = await q.query(
      `update cs_orders set status = 'cancelled', owner_note = $2, handled_at = now()
        where id = $1 and status = 'pending' returning agent_id, total, no`,
      [orderId, clip(ownerNote, 300)],
    );
    if (!o.rows[0]) throw new UserError("هذا الطلب تمت معالجته مسبقاً");
    const { agent_id, total, no } = o.rows[0];
    const bal = await q.query(`update cs_agents set balance = balance + $2 where id = $1 returning balance`, [agent_id, total]);
    await q.query(
      `insert into cs_wallet_tx(agent_id, amount, balance_after, kind, order_id, note) values ($1,$2,$3,'refund',$4,$5)`,
      [agent_id, total, bal.rows[0].balance, orderId, `استرجاع الطلب #${no}`],
    );
    return bal.rows[0].balance;
  });
}

/** SQL: how many cards of order `o` still have no code (0 when every card has one). */
const MISSING = `greatest(o.quantity - coalesce(cardinality(array_remove(string_to_array(o.codes, E'\\n'), '')), 0), 0)`;
/** SQL: orders the owner still has to act on — new orders, and delivered ones missing codes. */
const TODO = `(o.status = 'pending' or (o.status = 'delivered' and ${MISSING} > 0))`;

export async function listOrders({ status, agentId, limit = 200 } = {}) {
  const db = await getDb();
  const where = [];
  const params = [];
  if (status === "pending") {
    where.push(TODO);
  } else if (status) {
    params.push(status);
    where.push(`o.status = $${params.length}`);
  }
  if (agentId) {
    params.push(agentId);
    where.push(`o.agent_id = $${params.length}`);
  }
  params.push(limit);
  const r = await db.query(
    `select o.id, o.no, o.product_name, o.unit_price, o.quantity, o.total, o.status, o.agent_note, o.codes,
            o.owner_note, o.created_at, o.handled_at, a.username as agent_name, a.phone as agent_phone,
            case when o.status = 'delivered' then ${MISSING} else 0 end::int as missing
       from cs_orders o join cs_agents a on a.id = o.agent_id
      ${where.length ? "where " + where.join(" and ") : ""}
      order by ${TODO} desc, o.created_at desc limit $${params.length}`,
    params,
  );
  return r.rows;
}

export async function countPending() {
  const db = await getDb();
  const r = await db.query(`select count(*)::int as n from cs_orders o where ${TODO}`);
  return r.rows[0].n;
}

export async function stats() {
  const db = await getDb();
  const r = await db.query(
    `select
       (select count(*)::int from cs_orders o where ${TODO}) as pending,
       (select coalesce(sum(total),0)::bigint from cs_orders where status = 'delivered' and created_at > now() - interval '30 days') as sales30,
       (select coalesce(sum(balance),0)::bigint from cs_agents) as wallets,
       (select count(*)::int from cs_agents where active) as agents`,
  );
  return r.rows[0];
}
