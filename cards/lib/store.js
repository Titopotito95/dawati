import { getDb } from "./db.js";
import { addMissingCatalog } from "./seed.js";
import { cardSvg } from "./cardArt.js";
import { formatMoney } from "./money.js";
import { seal, open as openBox } from "./secretBox.js";
import { putMedia, deleteMedia } from "./media.js";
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

/**
 * Phone number reduced to its national digits, so «0912345678», «+218 91 234 5678», «00218912345678»
 * and Arabic digits all match. Empty when it does not look like a phone number.
 */
export function phoneKey(s) {
  let d = String(s ?? "")
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");
  d = d.replace(/^00/, "").replace(/^218/, "").replace(/^0+/, "");
  return d.length >= 7 && d.length <= 12 ? d : "";
}

/** Another agent already has this phone number? */
async function phoneTaken(db, phone, exceptId) {
  const key = phoneKey(phone);
  if (!key) return false;
  const r = await db.query(`select id, phone from cs_agents where phone is not null and phone <> ''`);
  return r.rows.some((a) => a.id !== exceptId && phoneKey(a.phone) === key);
}

function clip(s, n) {
  return String(s ?? "").trim().slice(0, n);
}

// ---------------------------------------------------------------- history

/** Writes one line of history. `q` is the database or the running transaction. */
async function logEvent(q, { actor, agentId = null, orderId = null, kind, message, amount = null, balanceAfter = null, detail = "" }) {
  await q.query(
    `insert into cs_events(actor, agent_id, order_id, kind, message, amount, balance_after, detail)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [actor, agentId, orderId, kind, clip(message, 300), amount, balanceAfter, String(detail || "").slice(0, 5000)],
  );
}

/** A successful login (owner or agent) goes into the history. */
export async function logLogin(role, id) {
  const db = await getDb();
  await logEvent(db, role === "owner"
    ? { actor: "owner", kind: "login", message: "دخول الإدارة" }
    : { actor: "agent", agentId: id, kind: "login", message: "تسجيل دخول" });
}

/** Groups of history lines for the filters of the history pages. */
export const HISTORY_GROUPS = {
  orders: ["order", "codes", "cancel"],
  wallet: ["topup", "deduct", "cancel"],
  agents: ["agent_new", "agent_edit", "agent_password", "agent_on", "agent_off", "login"],
  cards: ["card"],
  account: ["account", "login"],
};
/** What an agent sees of their own history. */
const AGENT_KINDS = ["order", "codes", "cancel", "topup", "deduct", "login", "agent_password"];

/**
 * History, newest first. agentId: one agent only; group: a key of HISTORY_GROUPS;
 * forAgent: only what that agent may see; before: id of the last line already shown (next page).
 */
/**
 * SQL for the start of a period of `p` days (a bound parameter): 0 means «today», since midnight
 * in Libya; otherwise the last p days.
 */
function SINCE(p) {
  return `(case when ${p}::int = 0 then (date_trunc('day', now() at time zone 'Africa/Tripoli') at time zone 'Africa/Tripoli') else now() - make_interval(days => ${p}::int) end)`;
}

/** Periods for the history filter: key → [label, days]. */
export const HISTORY_PERIODS = {
  today: ["اليوم", 0],
  week: ["آخر أسبوع", 7],
  month: ["آخر شهر", 30],
  "3m": ["3 شهور", 91],
  "6m": ["6 شهور", 182],
  year: ["سنة", 365],
};

export async function listHistory({ agentId, group, forAgent = false, before, period, limit = 100 } = {}) {
  const db = await getDb();
  const where = [];
  const params = [];
  const add = (sql, v) => { params.push(v); where.push(sql.replaceAll("?", `$${params.length}`)); };
  if (agentId) add("e.agent_id = ?", agentId);
  if (forAgent) add("e.kind = any(?::text[])", AGENT_KINDS);
  if (group && HISTORY_GROUPS[group]) {
    add("e.kind = any(?::text[])", HISTORY_GROUPS[group]);
    if (group === "account") where.push("e.agent_id is null");
    if (group === "agents") where.push("e.agent_id is not null");
  }
  if (before) add("e.id < ?", Number(before));
  if (period && HISTORY_PERIODS[period]) add(`e.at > ${SINCE("?")}`, HISTORY_PERIODS[period][1]);
  params.push(Math.min(Math.max(Number(limit) || 100, 1), 300));
  const r = await db.query(
    `select e.id, e.at, e.actor, e.kind, e.message, e.amount, e.balance_after, e.detail, e.agent_id, a.username as agent_name
       from cs_events e left join cs_agents a on a.id = e.agent_id
      ${where.length ? "where " + where.join(" and ") : ""}
      order by e.id desc limit $${params.length}`,
    params,
  );
  return r.rows;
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
      await logEvent(q, { actor: "owner", kind: "account", message: "استعادة حساب الإدارة (كلمة مرور جديدة)" });
      return existing.rows[0].id;
    }
    const r = await q.query(`insert into cs_owner(email, password_hash) values ($1,$2) returning id`, [email, hash]);
    await logEvent(q, { actor: "owner", kind: "account", message: "إنشاء حساب الإدارة" });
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
  await logEvent(db, { actor: "owner", kind: "account", message: hash ? "تغيير كلمة مرور الإدارة" : "تعديل بيانات حساب الإدارة" });
}

// ---------------------------------------------------------------- agents

export async function createAgent({ username, phone, password }) {
  const name = cleanUsername(username);
  if (name.length < 2 || name.length > 40) throw new UserError("اسم الوكيل يجب أن يكون بين 2 و 40 حرفاً");
  const problem = agentPasswordProblem(password);
  if (problem) throw new UserError(problem);
  const db = await getDb();
  if (await phoneTaken(db, phone)) throw new UserError("يوجد وكيل بنفس رقم الهاتف");
  const hash = await hashPassword(password);
  const r = await db.query(
    `insert into cs_agents(username, username_key, phone, password_hash, password_box) values ($1,$2,$3,$4,$5)
     on conflict (username_key) do nothing returning id`,
    [name, usernameKey(name), clip(phone, 30), hash, seal(password)],
  );
  if (!r.rows[0]) throw new UserError("يوجد وكيل بنفس الاسم، اختر اسماً آخر");
  await logEvent(db, { actor: "owner", agentId: r.rows[0].id, kind: "agent_new", message: `إضافة الوكيل ${name}` });
  return r.rows[0].id;
}

export async function listAgents() {
  const db = await getDb();
  const r = await db.query(
    `select a.id, a.username, a.phone, a.balance, a.active, a.created_at,
            (select count(*)::int from cs_orders o where o.agent_id = a.id and o.status = 'pending') as pending,
            (select coalesce(sum(o.total - o.refunded * o.unit_price),0)::bigint from cs_orders o where o.agent_id = a.id and o.status <> 'cancelled') as spent
       from cs_agents a order by a.created_at desc`,
  );
  return r.rows;
}

export async function getAgent(id) {
  const db = await getDb();
  const r = await db.query(`select id, username, phone, balance, active, created_at from cs_agents where id = $1`, [id]);
  return r.rows[0] || null;
}

/**
 * Agent login: the agent's name (or phone number) and the code. When `phone` is given it must be
 * the agent's phone number too (the login form asks for name, phone and code).
 */
export async function checkAgentLogin(username, password, phone) {
  const db = await getDb();
  let row = (await db.query(`select id, password_hash, active from cs_agents where username_key = $1`, [usernameKey(username)])).rows[0];
  const pk = phoneKey(username);
  if (!row && pk) {
    const r = await db.query(`select id, password_hash, active, phone from cs_agents where phone is not null and phone <> ''`);
    row = r.rows.find((a) => phoneKey(a.phone) === pk);
  }
  let ok = await verifyPassword(password, row ? row.password_hash : await dummyHash());
  if (row && ok && phone !== undefined) {
    const stored = row.phone ?? (await db.query(`select phone from cs_agents where id = $1`, [row.id])).rows[0]?.phone;
    ok = !!phoneKey(phone) && phoneKey(phone) === phoneKey(stored);
  }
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
    const r = await q.query(`update cs_agents set password_hash = $2, password_box = $3 where id = $1 returning username`, [agentId, hash, seal(password)]);
    if (!r.rows[0]) throw new UserError("الوكيل غير موجود");
    await q.query(`delete from cs_sessions where role = 'agent' and subject_id = $1`, [agentId]);
    await logEvent(q, {
      actor: "owner", agentId, kind: "agent_password",
      message: `تغيير رمز الوكيل ${r.rows[0].username}`,
      detail: "رمز دخول جديد (الرمز القديم لم يعد يعمل، وخرج الوكيل من كل الأجهزة)",
    });
  });
}

/** The agent's current login code for the owner, or null when it was set before codes were kept. */
export async function getAgentCode(agentId) {
  const db = await getDb();
  const r = await db.query(`select password_box from cs_agents where id = $1`, [agentId]);
  return openBox(r.rows[0]?.password_box);
}

export async function updateAgent(agentId, { username, phone }) {
  const name = cleanUsername(username);
  if (name.length < 2 || name.length > 40) throw new UserError("اسم الوكيل يجب أن يكون بين 2 و 40 حرفاً");
  const db = await getDb();
  const clash = await db.query(`select 1 from cs_agents where username_key = $1 and id <> $2`, [usernameKey(name), agentId]);
  if (clash.rows[0]) throw new UserError("يوجد وكيل بنفس الاسم، اختر اسماً آخر");
  if (await phoneTaken(db, phone, agentId)) throw new UserError("يوجد وكيل بنفس رقم الهاتف");
  const old = (await db.query(`select username, phone from cs_agents where id = $1`, [agentId])).rows[0];
  await db.query(`update cs_agents set username = $2, username_key = $3, phone = $4 where id = $1`, [agentId, name, usernameKey(name), clip(phone, 30)]);
  if (!old) return;
  // One clear history line per change: «تغيير اسم الوكيل…» and/or «تغيير هاتف الوكيل…».
  if (old.username !== name) {
    await logEvent(db, {
      actor: "owner", agentId, kind: "agent_edit",
      message: `تغيير اسم الوكيل من ${old.username} إلى ${name}`,
      detail: `الاسم القديم: ${old.username}\nالاسم الجديد: ${name}`,
    });
  }
  const oldPhone = old.phone || "";
  const newPhone = clip(phone, 30);
  if (oldPhone !== newPhone) {
    await logEvent(db, {
      actor: "owner", agentId, kind: "agent_edit",
      message: !newPhone ? `حذف هاتف الوكيل ${name}`
        : !oldPhone ? `إضافة هاتف للوكيل ${name}: ${newPhone}`
        : `تغيير هاتف الوكيل ${name} من ${oldPhone} إلى ${newPhone}`,
      detail: `الهاتف القديم: ${oldPhone || "—"}\nالهاتف الجديد: ${newPhone || "—"}`,
    });
  }
}

export async function setAgentActive(agentId, active) {
  const db = await getDb();
  await db.tx(async (q) => {
    const r = await q.query(`update cs_agents set active = $2 where id = $1 returning username`, [agentId, !!active]);
    if (!active) await q.query(`delete from cs_sessions where role = 'agent' and subject_id = $1`, [agentId]);
    const who = r.rows[0]?.username || "";
    await logEvent(q, active
      ? { actor: "owner", agentId, kind: "agent_on", message: `تفعيل حساب الوكيل ${who}`, detail: "يستطيع الدخول والشراء من جديد" }
      : { actor: "owner", agentId, kind: "agent_off", message: `إيقاف حساب الوكيل ${who}`, detail: "لا يستطيع الدخول أو الشراء، وخرج من كل الأجهزة" });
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
    await logEvent(q, {
      actor: "owner", agentId, kind, amount: delta, balanceAfter: r.rows[0].balance, detail: clip(note, 200),
      message: kind === "topup" ? "شحن المحفظة" : "خصم من المحفظة",
    });
    return r.rows[0].balance;
  });
}

export async function walletHistory(agentId, limit = 100, period) {
  const db = await getDb();
  const days = HISTORY_PERIODS[period]?.[1] ?? null;
  const r = await db.query(
    `select t.id, t.amount, t.balance_after, t.kind, t.note, t.created_at, o.no as order_no
       from cs_wallet_tx t left join cs_orders o on o.id = t.order_id
      where t.agent_id = $1 and ($3::int is null or t.created_at > ${SINCE("$3")})
      order by t.created_at desc, t.id limit $2`,
    [agentId, limit, days],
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
  if (price != null && (!Number.isInteger(price) || price <= 0)) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  const r = await db.query(
    `insert into cs_products(name, category, description, price, image, image_type) values ($1,$2,$3,$4,$5,$6) returning id`,
    [name, clip(category, 40), clip(description, 500), price, image ? image.bytes : null, image ? image.type : null],
  );
  await logEvent(db, { actor: "owner", kind: "card", message: `إضافة كرت: ${name}`, amount: price });
  return r.rows[0].id;
}

export async function updateProduct(id, { name, category, description, price, image }) {
  name = clip(name, 80);
  if (name.length < 2) throw new UserError("اكتب اسم الكرت");
  if (price != null && (!Number.isInteger(price) || price <= 0)) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  const old = (await db.query(`select name, price from cs_products where id = $1`, [id])).rows[0];
  await db.query(
    `update cs_products set name = $2, category = $3, description = $4, price = $5,
            image = case when $6::bytea is null then image else $6::bytea end,
            image_type = coalesce($7, image_type),
            art_image = case when $6::bytea is null then art_image end, updated_at = now()
      where id = $1`,
    [id, name, clip(category, 40), clip(description, 500), price, image ? image.bytes : null, image ? image.type : null],
  );
  if (old) {
    const changes = [];
    if (old.name !== name) changes.push(`الاسم كان: ${old.name}`);
    if ((old.price == null ? null : Number(old.price)) !== price) changes.push(`السعر من ${old.price == null ? "بدون سعر" : formatMoney(old.price)} إلى ${price == null ? "بدون سعر" : formatMoney(price)}`);
    if (image) changes.push("صورة جديدة");
    await logEvent(db, { actor: "owner", kind: "card", message: `تعديل كرت: ${name}`, detail: changes.join(" · ") });
  }
}

/** Same picture on every card of one company (e.g. all Libyana cards). Returns how many. */
export async function setBrandImage(brand, image) {
  if (!brand || !image) return 0;
  const db = await getDb();
  const r = await db.query(
    `update cs_products set image = $2, image_type = $3, art_image = null, updated_at = now() where art_brand = $1`,
    [brand, image.bytes, image.type],
  );
  await logEvent(db, { actor: "owner", kind: "card", message: `صورة جديدة لكل كروت الشركة (${r.rowCount} كرت)`, detail: brand });
  return r.rowCount;
}

/** Remove the price of every card (the owner sets them again one by one). Returns how many. */
export async function clearAllPrices() {
  const db = await getDb();
  const r = await db.query(`update cs_products set price = null, updated_at = now() where price is not null returning name`);
  if (r.rowCount) await logEvent(db, { actor: "owner", kind: "card", message: `حذف أسعار ${r.rowCount} كرت` });
  return r.rowCount;
}

/** Quick price change from the owner's card grid. */
export async function setProductPrice(id, price) {
  if (price != null && (!Number.isInteger(price) || price <= 0)) throw new UserError("السعر غير صحيح");
  const db = await getDb();
  const old = (await db.query(`select price from cs_products where id = $1`, [id])).rows[0];
  const r = await db.query(`update cs_products set price = $2, updated_at = now() where id = $1 returning name`, [id, price]);
  if (!r.rows[0]) throw new UserError("الكرت غير موجود");
  if (old && (old.price == null ? null : Number(old.price)) !== price) {
    const fmt = (v) => (v == null ? "بدون سعر" : formatMoney(v));
    await logEvent(db, { actor: "owner", kind: "card", message: `تغيير سعر ${r.rows[0].name}`, detail: `من ${fmt(old.price)} إلى ${fmt(price)}`, amount: price });
  }
}

/** «غير متوفر» / «متوفر»: an out-of-stock card stays visible to agents but cannot be bought. */
export async function setProductInStock(id, inStock) {
  const db = await getDb();
  const r = await db.query(`update cs_products set in_stock = $2, updated_at = now() where id = $1 returning name`, [id, !!inStock]);
  if (!r.rows[0]) throw new UserError("الكرت غير موجود");
  await logEvent(db, { actor: "owner", kind: "card", message: `${inStock ? "الكرت متوفر من جديد" : "الكرت غير متوفر"}: ${r.rows[0].name}` });
}

/** «غير متوفر» / «متوفر» for several cards at once (all values of one company). Returns how many. */
export async function setProductsInStock(ids, inStock) {
  const list = (ids || []).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  if (!list.length) throw new UserError("لا توجد كروت");
  const db = await getDb();
  const r = await db.query(`update cs_products set in_stock = $2, updated_at = now() where id = any($1::uuid[]) returning name`, [list, !!inStock]);
  if (r.rowCount) {
    await logEvent(db, {
      actor: "owner", kind: "card",
      message: `${inStock ? "متوفر من جديد" : "غير متوفر"}: ${r.rowCount} كرت`,
      detail: r.rows.map((x) => x.name).join("\n"),
    });
  }
  return r.rowCount;
}

/** Hide or show several cards at once (all values of one company). Returns how many. */
export async function setProductsActive(ids, active) {
  const list = (ids || []).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  if (!list.length) throw new UserError("لا توجد كروت");
  const db = await getDb();
  const r = await db.query(`update cs_products set active = $2, updated_at = now() where id = any($1::uuid[]) returning name`, [list, !!active]);
  if (r.rowCount) {
    await logEvent(db, { actor: "owner", kind: "card", message: `${active ? "إظهار" : "إخفاء"} ${r.rowCount} كرت`, detail: r.rows.map((x) => x.name).join("\n") });
  }
  return r.rowCount;
}

export async function setProductActive(id, active) {
  const db = await getDb();
  const r = await db.query(`update cs_products set active = $2, updated_at = now() where id = $1 returning name`, [id, !!active]);
  if (r.rows[0]) await logEvent(db, { actor: "owner", kind: "card", message: `${active ? "إظهار" : "إخفاء"} كرت: ${r.rows[0].name}` });
}

/** Delete a card. Past orders keep the card's name and price (they store a copy). */
export async function deleteProduct(id) {
  const db = await getDb();
  return db.tx(async (q) => {
    const names = await trashAndDelete(q, `p.id = $1`, [id]);
    if (names.length) await logEvent(q, { actor: "owner", kind: "card", message: `حذف كرت: ${names[0]}` });
    return names.length;
  });
}

/** How long a deleted card can be brought back. */
export const UNDO_MINUTES = 10;

/**
 * Deletes the cards matching `where`, keeping a copy in cs_trash so the owner can undo it for
 * UNDO_MINUTES. Returns the names deleted.
 */
async function trashAndDelete(q, where, params) {
  const rows = (await q.query(`select to_jsonb(p) as j, p.name from cs_products p where ${where} order by p.sort`, params)).rows;
  if (!rows.length) return [];
  const names = rows.map((r) => r.name);
  const label = names.length === 1 ? names[0] : `${names.length} كرت: ${names.slice(0, 3).join("، ")}${names.length > 3 ? "…" : ""}`;
  await q.query(`insert into cs_trash(label, items) values ($1, $2::jsonb)`, [label, JSON.stringify(rows.map((r) => r.j))]);
  await q.query(`delete from cs_products p where ${where}`, params);
  await q.query(`delete from cs_trash where at < now() - interval '1 day'`);
  return names;
}

/** Deletes of the last UNDO_MINUTES that can still be undone, newest first. */
export async function listRecentDeletes() {
  const db = await getDb();
  const r = await db.query(
    `select id, at, label, jsonb_array_length(items)::int as n,
            greatest(0, ceil(extract(epoch from (at + make_interval(mins => $1::int) - now())) / 60))::int as mins_left
       from cs_trash where restored_at is null and at > now() - make_interval(mins => $1::int)
      order by id desc`,
    [UNDO_MINUTES],
  );
  return r.rows;
}

/** Brings deleted cards back exactly as they were (same id, price, picture…). Returns how many. */
export async function undoDelete(trashId) {
  const db = await getDb();
  return db.tx(async (q) => {
    const t = (await q.query(
      `update cs_trash set restored_at = now()
        where id = $1 and restored_at is null and at > now() - make_interval(mins => $2::int) returning items, label`,
      [Number(trashId), UNDO_MINUTES],
    )).rows[0];
    if (!t) throw new UserError(`لا يمكن الاسترجاع: مرّت أكثر من ${UNDO_MINUTES} دقائق، أو تم الاسترجاع مسبقاً`);
    const r = await q.query(
      `insert into cs_products select * from jsonb_populate_recordset(null::cs_products, $1::jsonb) on conflict (id) do nothing returning name`,
      [JSON.stringify(t.items)],
    );
    await logEvent(q, { actor: "owner", kind: "card", message: `استرجاع ${r.rowCount === 1 ? `كرت: ${r.rows[0].name}` : `${r.rowCount} كرت`}`, detail: r.rows.map((x) => x.name).join("\n") });
    return r.rowCount;
  });
}

export async function listProducts({ includeHidden = false } = {}) {
  const db = await getDb();
  const r = await db.query(
    `select id, name, category, description, price, active, in_stock, (image is not null or art_brand is not null or art_image is not null) as has_image, (image is not null) as uploaded, art_label, art_unit,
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
    `select id, name, category, description, price, active, in_stock, (image is not null or art_brand is not null or art_image is not null) as has_image, (image is not null) as uploaded, art_label, art_unit,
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
  return db.tx(async (q) => {
    const names = await trashAndDelete(q, `p.id = any($1::uuid[])`, [list]);
    if (names.length) await logEvent(q, { actor: "owner", kind: "card", message: `حذف ${names.length} كرت`, detail: names.join("\n") });
    return names.length;
  });
}

/**
 * The owner's order of the cards: groups = [[id, id, …], …], one list per company, in the order
 * they should show. Every card gets a new sort number; cards not listed keep theirs, after these.
 */
export async function saveCardOrder(groups) {
  const ids = [];
  const sorts = [];
  (Array.isArray(groups) ? groups : []).forEach((g, gi) => {
    (Array.isArray(g) ? g : []).forEach((id, i) => {
      if (typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id) && !ids.includes(id)) {
        ids.push(id);
        sorts.push((gi + 1) * 100 + Math.min(i, 99));
      }
    });
  });
  if (!ids.length) throw new UserError("لا يوجد ترتيب لحفظه");
  const db = await getDb();
  return db.tx(async (q) => {
    const r = await q.query(
      `update cs_products p set sort = v.s, updated_at = now()
         from (select unnest($1::uuid[]) as id, unnest($2::int[]) as s) v
        where p.id = v.id`,
      [ids, sorts],
    );
    const top = groups.length * 100 + 100;
    await q.query(`update cs_products set sort = $2 + sort where not (id = any($1::uuid[])) and sort < $2`, [ids, top]);
    await logEvent(q, { actor: "owner", kind: "card", message: "تغيير ترتيب الكروت" });
    return r.rowCount;
  });
}

/** Delete every card in one section (category). */
export async function deleteCategory(category) {
  const db = await getDb();
  return db.tx(async (q) => {
    const names = await trashAndDelete(q, `p.category = $1`, [String(category)]);
    if (names.length) await logEvent(q, { actor: "owner", kind: "card", message: `حذف قسم ${category} (${names.length} كرت)`, detail: names.join("\n") });
    return names.length;
  });
}

/** Bring back the ready-made Libya cards that are missing (deleted ones come back). */
export async function restoreCatalog() {
  const db = await getDb();
  return db.tx(async (q) => {
    const n = await addMissingCatalog(q);
    if (n) await logEvent(q, { actor: "owner", kind: "card", message: `إرجاع الكروت الجاهزة (${n} كرت)` });
    return n;
  });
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
    const p = (await q.query(`select id, name, price, active, in_stock from cs_products where id = $1`, [productId])).rows[0];
    if (p && p.active && p.price == null) throw new UserError("هذا الكرت بدون سعر حالياً، جرّب لاحقاً");
    if (!p || !p.active || !p.in_stock) throw new UserError("هذا الكرت غير متوفر حالياً، جرّب لاحقاً");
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
    await logEvent(q, {
      actor: "agent", agentId, orderId: ins.rows[0].id, kind: "order", amount: -total, balanceAfter: bal.rows[0].balance,
      message: `طلب #${ins.rows[0].no}: ${p.name} × ${quantity}`, detail: clip(note, 300),
    });
    return { id: ins.rows[0].id, no: ins.rows[0].no, total, balance: bal.rows[0].balance, productName: p.name, quantity };
  });
}

/** Clean list of codes (array, or one text with a code per line); at most one per card. */
function cleanCodes(codes, quantity) {
  const list = (Array.isArray(codes) ? codes : String(codes || "").split("\n")).map((c) => String(c ?? "").trim());
  if (list.some((c) => c.length > 500)) throw new UserError("الكود طويل جداً");
  const filled = list.filter(Boolean);
  if (!filled.length) throw new UserError("اكتب كود كرت واحد على الأقل");
  if (filled.length > Number(quantity)) throw new UserError(`هذا الطلب فيه ${quantity} كروت فقط`);
  return filled;
}

/**
 * Owner sends card codes to the agent: one code per card. They can be sent all at once or
 * a few at a time — the order stays on the owner's list until every card has its code.
 */
export async function deliverOrder(orderId, codes, ownerNote) {
  const db = await getDb();
  return db.tx(async (q) => {
    const o = (await q.query(`select id, no, quantity - refunded as quantity, status, agent_id, product_name from cs_orders where id = $1 for update`, [orderId])).rows[0];
    if (!o || o.status !== "pending") throw new UserError("هذا الطلب تمت معالجته مسبقاً");
    const filled = cleanCodes(codes, o.quantity);
    await q.query(
      `update cs_orders set status = 'delivered', codes = $2, owner_note = $3, handled_at = now() where id = $1`,
      [orderId, filled.join("\n"), clip(ownerNote, 300)],
    );
    await logCodes(q, o, [], filled);
  });
}

/** Owner adds the remaining codes of an order (or corrects one): one code per card. */
export async function saveOrderCodes(orderId, codes) {
  const db = await getDb();
  return db.tx(async (q) => {
    const o = (await q.query(`select id, no, quantity - refunded as quantity, status, agent_id, product_name, codes from cs_orders where id = $1 for update`, [orderId])).rows[0];
    if (!o || o.status !== "delivered") throw new UserError("هذا الطلب ليس طلباً مسلّماً");
    const filled = cleanCodes(codes, o.quantity);
    await q.query(`update cs_orders set codes = $2, handled_at = now() where id = $1`, [orderId, filled.join("\n")]);
    await logCodes(q, o, String(o.codes || "").split("\n").map((c) => c.trim()).filter(Boolean), filled);
  });
}

/** History line for codes sent: only the new or changed codes, and how many the order now has. */
async function logCodes(q, o, before, after) {
  const added = after.filter((c) => !before.includes(c));
  const removed = before.filter((c) => !after.includes(c));
  if (!added.length && !removed.length) return;
  const done = after.length >= Number(o.quantity);
  const what = removed.length ? `تعديل أكواد الطلب #${o.no}` : `إرسال ${added.length} ${added.length === 1 ? "كود" : "أكواد"} للطلب #${o.no}`;
  await logEvent(q, {
    actor: "owner", agentId: o.agent_id, orderId: o.id, kind: "codes",
    message: `${what}: ${o.product_name} (${after.length} من ${o.quantity}${done ? " — اكتمل" : ""})`,
    detail: added.join("\n") + (removed.length ? `\n(بدل: ${removed.join("، ")})` : ""),
  });
}

/**
 * The owner cannot supply some cards of an order (new or partly delivered): their price goes
 * back to the agent's wallet. count: how many cards (default: every card still without a code).
 * An order whose every card was refunded and that got no code at all becomes cancelled.
 */
export async function refundMissing(orderId, ownerNote, count) {
  const db = await getDb();
  return db.tx(async (q) => {
    const o = (await q.query(
      `select o.no, o.agent_id, o.product_name, o.unit_price, o.quantity, o.refunded, o.status, o.codes, ${MISSING} as missing
         from cs_orders o where o.id = $1 and o.status in ('pending','delivered') for update`,
      [orderId],
    )).rows[0];
    const missing = Number(o?.missing || 0);
    if (!missing) throw new UserError("لا توجد كروت ناقصة في هذا الطلب");
    const n = count == null ? missing : Number(count);
    if (!Number.isInteger(n) || n < 1 || n > missing) throw new UserError(`يمكن إرجاع ثمن ${missing} ${missing === 1 ? "كرت" : "كروت"} فقط`);
    const amount = n * Number(o.unit_price);
    const allGone = Number(o.refunded) + n >= Number(o.quantity) && !String(o.codes || "").trim();
    await q.query(
      `update cs_orders set refunded = refunded + $2, handled_at = now(),
              status = case when $3 then 'cancelled' else status end where id = $1`,
      [orderId, n, allGone],
    );
    const bal = await q.query(`update cs_agents set balance = balance + $2 where id = $1 returning balance`, [o.agent_id, amount]);
    const what = `إرجاع ثمن ${n} ${n === 1 ? "كرت" : "كروت"} من الطلب #${o.no}`;
    await q.query(
      `insert into cs_wallet_tx(agent_id, amount, balance_after, kind, order_id, note) values ($1,$2,$3,'refund',$4,$5)`,
      [o.agent_id, amount, bal.rows[0].balance, orderId, what],
    );
    await logEvent(q, {
      actor: "owner", agentId: o.agent_id, orderId, kind: "cancel", amount, balanceAfter: bal.rows[0].balance,
      message: `${what}: ${o.product_name}${allGone ? " (أُلغي الطلب)" : ""}`, detail: clip(ownerNote, 300),
    });
    return { missing: n, amount, balance: bal.rows[0].balance, cancelled: allGone };
  });
}

/** Owner cancels a pending order: the full amount goes back to the agent's wallet. */
export async function cancelOrder(orderId, ownerNote) {
  const db = await getDb();
  return db.tx(async (q) => {
    const o = await q.query(
      `update cs_orders set status = 'cancelled', owner_note = $2, handled_at = now()
        where id = $1 and status = 'pending' returning agent_id, total - refunded * unit_price as total, no`,
      [orderId, clip(ownerNote, 300)],
    );
    if (!o.rows[0]) throw new UserError("هذا الطلب تمت معالجته مسبقاً");
    const { agent_id, no } = o.rows[0];
    const total = Number(o.rows[0].total);
    const bal = await q.query(`update cs_agents set balance = balance + $2 where id = $1 returning balance`, [agent_id, total]);
    await q.query(
      `insert into cs_wallet_tx(agent_id, amount, balance_after, kind, order_id, note) values ($1,$2,$3,'refund',$4,$5)`,
      [agent_id, total, bal.rows[0].balance, orderId, `استرجاع الطلب #${no}`],
    );
    await logEvent(q, {
      actor: "owner", agentId: agent_id, orderId, kind: "cancel", amount: total, balanceAfter: bal.rows[0].balance,
      message: `إلغاء الطلب #${no} وإرجاع المبلغ`, detail: clip(ownerNote, 300),
    });
    return bal.rows[0].balance;
  });
}

/**
 * Every refund (whole order cancelled, or the price of some cards given back), newest first,
 * with totals. agentId: one agent only.
 */
export async function listRefunds({ agentId, period, limit = 300 } = {}) {
  const db = await getDb();
  const params = [];
  let where = "e.kind = 'cancel'";
  if (agentId) {
    params.push(agentId);
    where += ` and e.agent_id = $${params.length}`;
  }
  if (period && HISTORY_PERIODS[period]) {
    params.push(HISTORY_PERIODS[period][1]);
    where += ` and e.at > ${SINCE("$" + params.length)}`;
  }
  const totals = (await db.query(
    `select count(*)::int as n, coalesce(sum(e.amount),0)::bigint as amount,
            coalesce(sum(round(e.amount::numeric / nullif(o.unit_price, 0))),0)::int as cards
       from cs_events e left join cs_orders o on o.id = e.order_id where ${where}`,
    params,
  )).rows[0];
  params.push(Math.min(Math.max(Number(limit) || 300, 1), 500));
  const rows = (await db.query(
    `select e.id, e.at, e.amount, e.balance_after, e.message, e.detail, e.agent_id, a.username as agent_name,
            o.no as order_no, o.product_name, o.unit_price, o.quantity,
            (e.message like 'إلغاء%') as whole_order
       from cs_events e
       left join cs_agents a on a.id = e.agent_id
       left join cs_orders o on o.id = e.order_id
      where ${where}
      order by e.id desc limit $${params.length}`,
    params,
  )).rows;
  return { totals, rows };
}

/** SQL: how many cards of order `o` still have no code (0 when every card has one). */
const MISSING = `greatest(o.quantity - o.refunded - coalesce(cardinality(array_remove(string_to_array(o.codes, E'\\n'), '')), 0), 0)`;
/** SQL: orders the owner still has to act on — new orders, and delivered ones missing codes. */
const TODO = `(o.status = 'pending' or (o.status = 'delivered' and ${MISSING} > 0))`;

export async function listOrders({ status, agentId, limit = 200 } = {}) {
  const db = await getDb();
  const where = [];
  const params = [];
  if (status === "pending") {
    where.push(TODO);
  } else if (status === "cancelled") {
    where.push("(o.status = 'cancelled' or o.refunded > 0)");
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
            case when o.status = 'delivered' then ${MISSING} else 0 end::int as missing,
            o.refunded, (o.quantity - o.refunded) as cards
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

/** Periods for the sales figure on the owner's orders page: key → [label, days]. */
export const SALES_PERIODS = {
  today: ["اليوم", 0],
  week: ["آخر أسبوع", 7],
  "3w": ["آخر 3 أسابيع", 21],
  month: ["آخر شهر", 30],
  "3m": ["آخر 3 شهور", 91],
  "6m": ["آخر 6 شهور", 182],
  year: ["آخر سنة", 365],
};

export async function stats(salesPeriod = "month") {
  const days = (SALES_PERIODS[salesPeriod] || SALES_PERIODS.month)[1];
  const db = await getDb();
  const r = await db.query(
    `select
       (select count(*)::int from cs_orders o where ${TODO}) as pending,
       (select coalesce(sum(total - refunded * unit_price),0)::bigint from cs_orders
         where status = 'delivered' and created_at > ${SINCE("$1")}) as sales30,
       (select coalesce(sum(balance),0)::bigint from cs_agents) as wallets,
       (select count(*)::int from cs_agents where active) as agents`,
    [days],
  );
  return r.rows[0];
}


/* ---------- ads: videos or pictures in the big banner at the top of the website */

const AD_TYPES = {
  "video/mp4": ["video", "mp4"],
  "video/webm": ["video", "webm"],
  "video/quicktime": ["video", "mov"],
  "image/jpeg": ["image", "jpg"],
  "image/png": ["image", "png"],
  "image/webp": ["image", "webp"],
};
export const MAX_AD_VIDEO = 24 * 1024 * 1024;
export const MAX_AD_IMAGE = 5 * 1024 * 1024;

export async function listAds({ activeOnly = false } = {}) {
  const db = await getDb();
  const r = await db.query(
    `select id, kind, media_key, mime, size_bytes, title, subtitle, button_text, tab_label, tag, chips, family_key, active, sort, created_at
       from cs_ads ${activeOnly ? "where active" : ""} order by sort, created_at`,
  );
  return r.rows;
}

/** The ad's extra words, cleaned: chips as «PS5، Xbox» or «PS5, Xbox» → "PS5,Xbox". */
function adDetails({ tabLabel = "", tag = "", chips = "", familyKey = "" } = {}) {
  const list = String(chips || "").split(/[,،]/).map((c) => clip(c, 16)).filter(Boolean).slice(0, 5);
  return [clip(tabLabel, 24), clip(tag, 24), list.join(","), /^[a-z0-9:_-]{0,60}$/i.test(familyKey || "") ? familyKey || "" : ""];
}

/** file: { bytes: Uint8Array, type, size }. Saves the file first, then the ad. */
export async function createAd({ file, title, subtitle, buttonText, ...details }) {
  if (!file || !file.size) throw new UserError("اختر فيديو أو صورة للإعلان");
  const t = AD_TYPES[file.type];
  if (!t) throw new UserError("الملف يجب أن يكون فيديو (MP4 أو MOV أو WEBM) أو صورة (JPG أو PNG أو WEBP)");
  const [kind, ext] = t;
  if (kind === "video" && file.size > MAX_AD_VIDEO) throw new UserError("الفيديو كبير، الحد الأقصى 24 ميغابايت. قصّره أو صغّر جودته ثم ارفعه.");
  if (kind === "image" && file.size > MAX_AD_IMAGE) throw new UserError("الصورة كبيرة، الحد الأقصى 5 ميغابايت");
  const id = crypto.randomUUID();
  const key = `/ads/${id}.${ext}`;
  await putMedia(key, file.bytes, file.type);
  const db = await getDb();
  return db.tx(async (q) => {
    const next = (await q.query(`select coalesce(max(sort), 0) + 1 as s from cs_ads`)).rows[0].s;
    await q.query(
      `insert into cs_ads(id, kind, media_key, mime, size_bytes, title, subtitle, button_text, sort, tab_label, tag, chips, family_key)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [id, kind, key, file.type, file.size, clip(title, 80), clip(subtitle, 160), clip(buttonText, 30), next, ...adDetails(details)],
    );
    await logEvent(q, { actor: "owner", kind: "card", message: kind === "video" ? "إضافة إعلان فيديو" : "إضافة إعلان صورة", detail: clip(title, 80) });
    return id;
  });
}

export async function setAdActive(id, active) {
  const db = await getDb();
  const r = await db.query(`update cs_ads set active = $2 where id = $1 returning title`, [id, !!active]);
  if (!r.rows[0]) throw new UserError("الإعلان غير موجود");
}

export async function updateAdText(id, { title, subtitle, buttonText, ...details }) {
  const db = await getDb();
  const r = await db.query(
    `update cs_ads set title = $2, subtitle = $3, button_text = $4, tab_label = $5, tag = $6, chips = $7, family_key = $8 where id = $1 returning id`,
    [id, clip(title, 80), clip(subtitle, 160), clip(buttonText, 30), ...adDetails(details)]);
  if (!r.rows[0]) throw new UserError("الإعلان غير موجود");
}

/** dir: -1 earlier, +1 later. */
export async function moveAd(id, dir) {
  const db = await getDb();
  return db.tx(async (q) => {
    const ads = (await q.query(`select id from cs_ads order by sort, created_at`)).rows.map((r) => r.id);
    const i = ads.indexOf(id);
    const j = i + (dir < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= ads.length) return;
    [ads[i], ads[j]] = [ads[j], ads[i]];
    await q.query(`update cs_ads a set sort = v.s from (select unnest($1::uuid[]) id, generate_series(1, $2::int) s) v where a.id = v.id`, [ads, ads.length]);
  });
}

export async function deleteAd(id) {
  const db = await getDb();
  const ad = (await db.query(`delete from cs_ads where id = $1 returning media_key, title, kind`, [id])).rows[0];
  if (!ad) throw new UserError("الإعلان غير موجود");
  await deleteMedia(ad.media_key);
  await logEvent(db, { actor: "owner", kind: "card", message: "حذف إعلان", detail: ad.title || ad.kind });
}

/* ---------- statistics page for the owner */

/**
 * Everything the «الإحصائيات» page shows for one period (a HISTORY_PERIODS key, or "" for all time):
 * totals, a sales series (by hour / day / week / month), best-selling cards and top agents.
 * Sales = delivered orders minus the cards refunded in them.
 */
export async function ownerStats(period = "month", { agentId = null } = {}) {
  const days = HISTORY_PERIODS[period]?.[1];
  const all = days == null;
  const db = await getDb();
  const P = all ? [] : [days];
  // An agent's own page passes agentId: every number then counts only that agent's orders and wallet.
  if (agentId) P.push(agentId);
  const A = agentId ? `$${P.length}::uuid` : null;
  const own = (col) => (A ? ` and ${col} = ${A}` : "");
  const cond = (col) => (all ? "true" : `${col} > ${SINCE("$1")}`);
  const NET = "(o.total - o.refunded * o.unit_price)";

  const [tot, money, now, top, agents] = await Promise.all([
    db.query(
      `select coalesce(sum(${NET}) filter (where o.status = 'delivered'), 0)::bigint as sales,
              count(*) filter (where o.status = 'delivered')::int as delivered,
              coalesce(sum(o.quantity - o.refunded) filter (where o.status = 'delivered'), 0)::int as cards,
              count(*) filter (where o.status = 'cancelled')::int as cancelled,
              count(*)::int as orders,
              count(distinct o.agent_id) filter (where o.status = 'delivered')::int as buyers
         from cs_orders o where ${cond("o.created_at")}${own("o.agent_id")}`, P),
    db.query(
      `select coalesce(sum(amount) filter (where kind = 'topup'), 0)::bigint as topups,
              coalesce(sum(amount) filter (where kind = 'refund'), 0)::bigint as refunds
         from cs_wallet_tx where ${cond("created_at")}${own("agent_id")}`, P),
    agentId
      ? db.query(
        `select (select count(*)::int from cs_orders o where ${TODO} and o.agent_id = $1) as pending,
                (select balance from cs_agents where id = $1)::bigint as wallets, 1 as agents`, [agentId])
      : db.query(
        `select (select count(*)::int from cs_orders o where ${TODO}) as pending,
                (select coalesce(sum(balance), 0)::bigint from cs_agents) as wallets,
                (select count(*)::int from cs_agents where active) as agents`),
    db.query(
      `select o.product_name as name, sum(o.quantity - o.refunded)::int as qty, sum(${NET})::bigint as sales
         from cs_orders o where o.status = 'delivered' and ${cond("o.created_at")}${own("o.agent_id")}
        group by o.product_name having sum(o.quantity - o.refunded) > 0 order by sales desc, qty desc limit 8`, P),
    db.query(
      `select a.username as name, count(o.id)::int as orders, sum(${NET})::bigint as sales
         from cs_orders o join cs_agents a on a.id = o.agent_id
        where o.status = 'delivered' and ${cond("o.created_at")}${own("o.agent_id")}
        group by a.id, a.username order by sales desc limit 8`, P),
  ]);

  // The chart: hours for «اليوم», days up to a month, weeks up to 6 months, months beyond.
  const unit = days === 0 ? "hour" : !all && days <= 31 ? "day" : !all && days <= 182 ? "week" : "month";
  const startSql = all
    ? `coalesce((select min(created_at) from cs_orders where status = 'delivered'${own("agent_id")}), now() - interval '30 days')`
    : SINCE("$1");
  const series = await db.query(
    `with b as (
       select generate_series(date_trunc('${unit}', ${startSql} at time zone 'Africa/Tripoli'),
                              date_trunc('${unit}', now() at time zone 'Africa/Tripoli'),
                              interval '1 ${unit}') as t)
     select to_char(b.t, 'YYYY-MM-DD"T"HH24:MI') as t,
            coalesce(sum(${NET}), 0)::bigint as sales, count(o.id)::int as orders
       from b left join cs_orders o
         on o.status = 'delivered' and date_trunc('${unit}', o.created_at at time zone 'Africa/Tripoli') = b.t${own("o.agent_id")}
      group by b.t order by b.t`, P);

  return { ...tot.rows[0], ...money.rows[0], ...now.rows[0], unit, series: series.rows, top: top.rows, topAgents: agents.rows };
}
