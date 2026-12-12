import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.CARDS_TEST = "1";
const store = await import("../lib/store.js");
const { parseMoney, formatMoney } = await import("../lib/money.js");

let agentId;
let productId;

before(async () => {
  agentId = await store.createAgent({ username: "  Ahmed   Tripoli ", phone: "0912345678", password: "secret1" });
  productId = await store.createProduct({ name: "Shahid VIP", category: "اشتراكات", description: "", price: 1000 });
});

test("money parsing", () => {
  assert.equal(parseMoney("300"), 30000);
  assert.equal(parseMoney("٣٠٠"), 30000);
  assert.equal(parseMoney("1,250.5"), 125050);
  assert.equal(parseMoney("0"), null);
  assert.equal(parseMoney("-5"), null);
  assert.equal(parseMoney("abc"), null);
  assert.equal(formatMoney(30000), "300.00 $");
});

test("agent logs in by name (any case / spacing), not by email", async () => {
  assert.equal((await store.checkAgentLogin("ahmed tripoli", "secret1")).ok, true);
  assert.equal((await store.checkAgentLogin("Ahmed Tripoli", "wrong")).ok, false);
  await assert.rejects(store.createAgent({ username: "AHMED TRIPOLI", password: "xxxxxx" }), store.UserError);
});

test("cannot buy with an empty wallet", async () => {
  await assert.rejects(
    store.placeOrder({ agentId, productId, quantity: 1, note: "", idempotencyKey: "k0" }),
    /رصيدك غير كافٍ/,
  );
  assert.equal((await store.listOrders({ agentId })).length, 0);
});

test("owner top-up, purchase debits the wallet, double tap buys once", async () => {
  assert.equal(await store.adjustWallet(agentId, 30000, "topup", "cash"), 30000);
  const o1 = await store.placeOrder({ agentId, productId, quantity: 3, note: "", idempotencyKey: "k1" });
  assert.equal(o1.total, 3000);
  assert.equal(o1.balance, 27000);
  const again = await store.placeOrder({ agentId, productId, quantity: 3, note: "", idempotencyKey: "k1" });
  assert.equal(again.duplicate, true);
  assert.equal((await store.getAgent(agentId)).balance, 27000);
  assert.equal(await store.countPending(), 1);
});

test("deliver shows code; cancel refunds the full amount once", async () => {
  const [pending] = await store.listOrders({ status: "pending" });
  // 3 cards → exactly one code for each card
  await assert.rejects(store.deliverOrder(pending.id, ["", " "], ""), store.UserError);
  await assert.rejects(store.deliverOrder(pending.id, ["A", "B", "C", "D"], ""), /3 كروت/);
  await store.deliverOrder(pending.id, [" AAAA-1111 ", "BBBB-2222", "CCCC-3333"], "");
  const done = (await store.listOrders({ agentId })).find((o) => o.id === pending.id);
  assert.equal(done.codes, "AAAA-1111\nBBBB-2222\nCCCC-3333");
  assert.equal(done.missing, 0);
  assert.equal(await store.countPending(), 0);
  await assert.rejects(store.cancelOrder(pending.id, ""), store.UserError);
  assert.equal((await store.getAgent(agentId)).balance, 27000);

  const o2 = await store.placeOrder({ agentId, productId, quantity: 2, note: "", idempotencyKey: "k2" });
  assert.equal(o2.balance, 25000);
  assert.equal(await store.cancelOrder(o2.id, "out of stock"), 27000);
  await assert.rejects(store.cancelOrder(o2.id, ""), store.UserError);
  const kinds = (await store.walletHistory(agentId)).map((t) => t.kind).sort();
  assert.deepEqual(kinds, ["purchase", "purchase", "refund", "topup"]);
  // an order delivered with fewer codes than cards stays on the owner's list until completed
  const o3 = await store.placeOrder({ agentId, productId, quantity: 3, note: "", idempotencyKey: "k3" });
  await store.deliverOrder(o3.id, ["X1", "X2", "X3"], "");
  const db = await (await import("../lib/db.js")).getDb();
  await db.query(`update cs_orders set codes = 'ONLY-ONE' where id = $1`, [o3.id]);
  let [todo] = await store.listOrders({ status: "pending" });
  assert.equal(todo.id, o3.id);
  assert.equal(todo.missing, 2);
  assert.equal(await store.countPending(), 1);
  // codes can be sent a few at a time: the order stays on the list until every card has one
  await store.saveOrderCodes(o3.id, ["ONLY-ONE", "", "Z3"]);
  assert.equal((await store.listOrders({ status: "pending" }))[0].missing, 1);
  await store.saveOrderCodes(o3.id, ["ONLY-ONE", "Z3", "Z2"]);
  assert.equal((await store.listOrders({ status: "pending" })).length, 0);
  assert.equal(await store.countPending(), 0);
  await store.adjustWallet(agentId, o3.total, "topup", "test: undo k3");
});

test("parallel purchases never overdraw the wallet", async () => {
  const id = await store.createAgent({ username: "racer", password: "secret1" });
  await store.adjustWallet(id, 2500, "topup", "");
  const results = await Promise.allSettled(
    Array.from({ length: 5 }, (_, i) => store.placeOrder({ agentId: id, productId, quantity: 1, note: "", idempotencyKey: "race" + i })),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 2);
  assert.equal((await store.getAgent(id)).balance, 500);
});

test("deduct cannot go below zero; hidden or deleted cards cannot be bought", async () => {
  await assert.rejects(store.adjustWallet(agentId, 9999999, "deduct", ""), /أقل من المبلغ/);
  await store.setProductActive(productId, false);
  await assert.rejects(store.placeOrder({ agentId, productId, quantity: 1, note: "", idempotencyKey: "k3" }), /غير متوفر/);
  await store.deleteProduct(productId);
  await assert.rejects(store.placeOrder({ agentId, productId, quantity: 1, note: "", idempotencyKey: "k4" }), /غير متوفر/);
  // past orders keep the card name after it is deleted
  assert.ok((await store.listOrders({ agentId })).every((o) => o.product_name === "Shahid VIP"));
});

test("owner setup, login by email, password reset, and agent password change", async () => {
  await assert.rejects(store.setupOwner("not-an-email", "abcdef12345"), store.UserError);
  await store.setupOwner("Owner@Example.com", "abcdef12345");
  assert.ok(await store.checkOwnerLogin("owner@example.com", "abcdef12345"));
  assert.equal(await store.checkOwnerLogin("owner@example.com", "nope"), null);
  await store.setupOwner("owner@example.com", "newpass98765");
  assert.equal(await store.checkOwnerLogin("owner@example.com", "abcdef12345"), null);
  assert.ok(await store.checkOwnerLogin("owner@example.com", "newpass98765"));

  await store.setAgentPassword(agentId, "brandnew1");
  assert.equal((await store.checkAgentLogin("ahmed tripoli", "secret1")).ok, false);
  assert.equal((await store.checkAgentLogin("ahmed tripoli", "brandnew1")).ok, true);
  await store.setAgentActive(agentId, false);
  assert.equal((await store.checkAgentLogin("ahmed tripoli", "brandnew1")).disabled, true);
});

test("ready-made Libya cards: added once, deleted ones come back only on request", async () => {
  const { CATALOG } = await import("../lib/catalog.js");
  assert.equal(await store.restoreCatalog(), CATALOG.length);
  assert.equal(await store.restoreCatalog(), 0);
  const all = await store.listProducts({ includeHidden: true });
  const pubg = all.filter((p) => p.name.startsWith("ببجي"));
  assert.equal(await store.deleteProducts(pubg.map((p) => p.id)), pubg.length);
  assert.ok(await store.deleteCategory("شحن رصيد ليبيا") > 0);
  const img = await store.getProductImage(all.find((p) => p.name === "شاهد VIP شهر").id);
  assert.equal(img.type, "image/svg+xml");
  assert.match(img.body.toString(), /SHAHID/);
  assert.ok(await store.restoreCatalog() >= pubg.length);
});

test("cards added to the list later reach a store that already exists, once", async () => {
  const { getDb } = await import("../lib/db.js");
  const { seedOnce } = await import("../lib/seed.js");
  const db = await getDb();
  await db.query(`delete from cs_products where name in ('ليبيانا 50 دينار','المدار 50 دينار')`);
  await db.query(`insert into cs_flags(key) values ('catalog_seeded') on conflict do nothing`);
  await db.tx((q) => seedOnce(q));
  const names = (await store.listProducts({ includeHidden: true })).map((p) => p.name);
  assert.ok(names.includes("ليبيانا 50 دينار") && names.includes("المدار 50 دينار"));
  await store.deleteProducts((await store.listProducts()).filter((p) => p.name.endsWith("50 دينار") && !p.name.startsWith("LTT")).map((p) => p.id));
  await db.tx((q) => seedOnce(q));
  assert.ok(!(await store.listProducts()).some((p) => p.name === "ليبيانا 50 دينار"));
});

test("quick price change", async () => {
  const p = (await store.listProducts())[0];
  await store.setProductPrice(p.id, 1234);
  assert.equal((await store.getProduct(p.id)).price, 1234);
  await assert.rejects(store.setProductPrice(p.id, 0), store.UserError);
});

test("every table has row level security on (Supabase Data API sees nothing)", async () => {
  const { getDb } = await import("../lib/db.js");
  const db = await getDb();
  const r = await db.query(`select relname from pg_class where relname like 'cs\\_%' and relkind = 'r' and not relrowsecurity`);
  assert.deepEqual(r.rows, []);
});

test("owner account from OWNER_EMAIL / OWNER_PASSWORD, only when none exists", async () => {
  const { getDb } = await import("../lib/db.js");
  const { ownerFromEnv } = await import("../lib/seed.js");
  const db = await getDb();
  await db.query(`delete from cs_owner`);
  process.env.OWNER_EMAIL = "Boss@Example.com";
  process.env.OWNER_PASSWORD = "short1";
  await db.tx((q) => ownerFromEnv(q));
  assert.equal(await store.ownerExists(), false); // too weak: not created
  process.env.OWNER_PASSWORD = "Abcd1234.";
  await db.tx((q) => ownerFromEnv(q));
  assert.ok(await store.checkOwnerLogin("boss@example.com", "Abcd1234."));
  process.env.OWNER_PASSWORD = "Other9999x";
  await db.tx((q) => ownerFromEnv(q));
  assert.equal(await store.checkOwnerLogin("boss@example.com", "Other9999x"), null); // existing owner untouched
  delete process.env.OWNER_EMAIL; delete process.env.OWNER_PASSWORD;
});

test("real card pictures: ready-made cards get them, an uploaded picture wins, whole-brand picture", async () => {
  const all = await store.listProducts({ includeHidden: true });
  const lib5 = all.find((p) => p.name === "ليبيانا 10 دينار");
  assert.equal(lib5.picture, "/cards/libyana-10.webp");
  assert.ok(all.some((p) => p.name === "المدار 40 دينار"));
  const img = { bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47]), type: "image/png" };
  await store.updateProduct(lib5.id, { name: lib5.name, category: lib5.category, description: "", price: lib5.price, image: img });
  assert.equal((await store.getProduct(lib5.id)).picture, null);
  const n = await store.setBrandImage("libyana", img);
  assert.equal(n, all.filter((p) => p.art_brand === "libyana").length);
  assert.ok((await store.listProducts()).filter((p) => p.art_brand === "libyana").every((p) => !p.picture && p.has_image));
});

test("history records orders, codes, wallet, cards and logins; agents only see their own", async () => {
  const other = await store.createAgent({ username: "Salem", password: "secret2" });
  const productId = await store.createProduct({ name: "Shahid VIP", category: "اشتراكات", description: "", price: 1000 });
  await store.adjustWallet(other, 5000, "topup", "cash 50");
  const o = await store.placeOrder({ agentId: other, productId, quantity: 2, note: "for Ali", idempotencyKey: "h1" });
  await store.deliverOrder(o.id, ["CODE-1"], "");
  await store.saveOrderCodes(o.id, ["CODE-1", "CODE-2"]);
  await store.logLogin("agent", other);
  await store.setProductPrice(productId, 1100);

  const mine = await store.listHistory({ agentId: other, forAgent: true });
  assert.deepEqual(mine.map((e) => e.kind), ["login", "codes", "codes", "order", "topup"]);
  assert.equal(mine[1].detail, "CODE-2");
  assert.match(mine[1].message, /2 من 2 — اكتمل/);
  assert.equal(mine[2].detail, "CODE-1");
  assert.equal(Number(mine[3].amount), -2000);
  assert.equal(Number(mine[4].balance_after), 5000);
  assert.ok(!mine.some((e) => e.agent_id !== other), "an agent never sees another agent's history");
  assert.ok(!mine.some((e) => e.kind === "agent_new"), "agents do not see owner-only lines");

  const all = await store.listHistory({});
  assert.ok(all.some((e) => e.kind === "card" && /تغيير سعر Shahid VIP/.test(e.message)));
  assert.ok(all.some((e) => e.kind === "agent_new" && e.agent_id === other));
  const cards = await store.listHistory({ group: "cards" });
  assert.ok(cards.length && cards.every((e) => e.kind === "card"));
  const page2 = await store.listHistory({ before: all[2].id, limit: 2 });
  assert.deepEqual(page2.map((e) => e.id), [all[3].id, all[4].id]);
});

test("refund the cards that never got a code: money back once, order complete", async () => {
  const ag = await store.createAgent({ username: "Refund Agent", password: "secret3" });
  const pid = await store.createProduct({ name: "Almadar 10", category: "شحن", description: "", price: 150 });
  await store.adjustWallet(ag, 1000, "topup", "");
  const o = await store.placeOrder({ agentId: ag, productId: pid, quantity: 4, note: "", idempotencyKey: "r1" });
  assert.equal((await store.getAgent(ag)).balance, 400);
  await store.deliverOrder(o.id, ["M-1"], "");
  const r = await store.refundMissing(o.id, "out of stock");
  assert.deepEqual([r.missing, r.amount], [3, 450]);
  assert.equal((await store.getAgent(ag)).balance, 850);
  await assert.rejects(store.refundMissing(o.id, ""), /لا توجد كروت ناقصة/); // never twice
  const [row] = await store.listOrders({ agentId: ag });
  assert.deepEqual([row.missing, row.refunded, row.cards], [0, 3, 1]);
  assert.equal((await store.listOrders({ status: "pending", agentId: ag })).length, 0);
  await assert.rejects(store.saveOrderCodes(o.id, ["M-1", "M-2"]), /1 كروت فقط/); // refunded cards take no code
  const h = await store.listHistory({ agentId: ag, forAgent: true });
  assert.equal(h[0].kind, "cancel");
  assert.equal(Number(h[0].amount), 450);
});

test("refund one card at a time, on a new order and on a partly delivered one", async () => {
  const ag = await store.createAgent({ username: "One By One", password: "secret4" });
  const pid = await store.createProduct({ name: "beIN month", category: "رياضة", description: "", price: 2000 });
  await store.adjustWallet(ag, 10000, "topup", "");
  // new order of 3: refund 1, deliver the 2 others
  const a = await store.placeOrder({ agentId: ag, productId: pid, quantity: 3, note: "", idempotencyKey: "o1" });
  await store.refundMissing(a.id, "", 1);
  assert.equal((await store.getAgent(ag)).balance, 6000);
  let [row] = await store.listOrders({ status: "pending", agentId: ag });
  assert.deepEqual([row.status, row.cards, row.refunded], ["pending", 2, 1]);
  await assert.rejects(store.deliverOrder(a.id, ["X", "Y", "Z"], ""), /2 كروت فقط/);
  await store.deliverOrder(a.id, ["X"], "");
  await store.refundMissing(a.id, "", 1); // the last one too
  assert.equal((await store.getAgent(ag)).balance, 8000);
  [row] = (await store.listOrders({ agentId: ag })).filter((o) => o.id === a.id);
  assert.deepEqual([row.status, row.missing, row.refunded, row.cards], ["delivered", 0, 2, 1]);
  // new order of 2: refund 1, cancel the rest → only the remaining card is paid back
  const b = await store.placeOrder({ agentId: ag, productId: pid, quantity: 2, note: "", idempotencyKey: "o2" });
  await store.refundMissing(b.id, "", 1);
  await assert.rejects(store.refundMissing(b.id, "", 2), /1 كرت فقط/);
  assert.equal(await store.cancelOrder(b.id, ""), 8000);
  // refunding every card of an order with no code cancels it
  const c = await store.placeOrder({ agentId: ag, productId: pid, quantity: 2, note: "", idempotencyKey: "o3" });
  await store.refundMissing(c.id, "", 1);
  const r = await store.refundMissing(c.id, "", 1);
  assert.equal(r.cancelled, true);
  assert.equal((await store.getAgent(ag)).balance, 8000);
  assert.equal((await store.listOrders({ status: "pending", agentId: ag })).length, 0);
});

test("refunds page: every cancel and card refund with totals, per agent", async () => {
  const ag = await store.createAgent({ username: "Refund List", password: "secret5" });
  const pid = await store.createProduct({ name: "TOD month", category: "رياضة", description: "", price: 1500 });
  await store.adjustWallet(ag, 10000, "topup", "");
  const a = await store.placeOrder({ agentId: ag, productId: pid, quantity: 2, note: "", idempotencyKey: "rl1" });
  await store.cancelOrder(a.id, "no stock");
  const b = await store.placeOrder({ agentId: ag, productId: pid, quantity: 3, note: "", idempotencyKey: "rl2" });
  await store.deliverOrder(b.id, ["T1"], "");
  await store.refundMissing(b.id, "later", 1);
  const { totals, rows } = await store.listRefunds({ agentId: ag });
  assert.deepEqual([totals.n, Number(totals.amount)], [2, 4500]);
  assert.equal(rows[0].whole_order, false);
  assert.equal(Number(rows[0].amount), 1500);
  assert.equal(rows[0].detail, "later");
  assert.equal(rows[1].whole_order, true);
  assert.equal(Number(rows[1].amount), 3000);
  assert.equal(rows[1].detail, "no stock");
  assert.ok((await store.listRefunds({})).totals.n >= 2);
});

test("history period filter: last week / month / year", async () => {
  const ag = await store.createAgent({ username: "Period Agent", password: "secret6" });
  await store.adjustWallet(ag, 1000, "topup", "new");
  const { getDb } = await import("../lib/db.js");
  const db = await getDb();
  await store.adjustWallet(ag, 500, "topup", "old");
  await db.query(`update cs_events set at = now() - interval '40 days' where agent_id = $1 and detail = 'old'`, [ag]);
  const all = await store.listHistory({ agentId: ag });
  const week = await store.listHistory({ agentId: ag, period: "week" });
  const year = await store.listHistory({ agentId: ag, period: "year" });
  assert.equal(all.length - week.length, 1);
  assert.equal(year.length, all.length);
  assert.ok(!week.some((e) => e.detail === "old"));
});

test("wallet movements period filter", async () => {
  const ag = await store.createAgent({ username: "Wallet Period", password: "secret7" });
  await store.adjustWallet(ag, 1000, "topup", "new");
  await store.adjustWallet(ag, 500, "topup", "old");
  const { getDb } = await import("../lib/db.js");
  await (await getDb()).query(`update cs_wallet_tx set created_at = now() - interval '100 days' where agent_id = $1 and note = 'old'`, [ag]);
  assert.equal((await store.walletHistory(ag, 100)).length, 2);
  assert.equal((await store.walletHistory(ag, 100, "month")).length, 1);
  assert.equal((await store.walletHistory(ag, 100, "6m")).length, 2);
});

test("sales figure follows the chosen period", async () => {
  const ag = await store.createAgent({ username: "Sales Period", password: "secret8" });
  const pid = await store.createProduct({ name: "Sales card", category: "x", description: "", price: 1000 });
  await store.adjustWallet(ag, 5000, "topup", "");
  const o = await store.placeOrder({ agentId: ag, productId: pid, quantity: 1, note: "", idempotencyKey: "sp1" });
  await store.deliverOrder(o.id, ["S1"], "");
  const { getDb } = await import("../lib/db.js");
  await (await getDb()).query(`update cs_orders set created_at = now() - interval '60 days' where id = $1`, [o.id]);
  const month = Number((await store.stats("month")).sales30);
  const three = Number((await store.stats("3m")).sales30);
  assert.equal(three - month, 1000);
  assert.equal(Number((await store.stats()).sales30), month);
});

test("«ملغية ومسترجعة» lists cancelled orders and orders with some cards refunded", async () => {
  const ag = await store.createAgent({ username: "Refund Filter", password: "secret9" });
  const pid = await store.createProduct({ name: "Filter card", category: "x", description: "", price: 100 });
  await store.adjustWallet(ag, 5000, "topup", "");
  const a = await store.placeOrder({ agentId: ag, productId: pid, quantity: 3, note: "", idempotencyKey: "rf1" });
  await store.deliverOrder(a.id, ["A1"], "");
  await store.refundMissing(a.id, "", 1);
  const b = await store.placeOrder({ agentId: ag, productId: pid, quantity: 1, note: "", idempotencyKey: "rf2" });
  await store.cancelOrder(b.id, "");
  const c = await store.placeOrder({ agentId: ag, productId: pid, quantity: 1, note: "", idempotencyKey: "rf3" });
  await store.deliverOrder(c.id, ["C1"], "");
  const ids = (await store.listOrders({ status: "cancelled", agentId: ag })).map((o) => o.id).sort();
  assert.deepEqual(ids, [a.id, b.id].sort());
});

test("the owner can see an agent's code again (kept encrypted), logins still use the hash", async () => {
  process.env.CARDS_SECRET_KEY = "test-secret-key-1234567890";
  const ag = await store.createAgent({ username: "Code Agent", password: "code12345" });
  assert.equal(await store.getAgentCode(ag), "code12345");
  await store.setAgentPassword(ag, "newcode678");
  assert.equal(await store.getAgentCode(ag), "newcode678");
  assert.equal((await store.checkAgentLogin("code agent", "newcode678")).ok, true);
  const { getDb } = await import("../lib/db.js");
  const row = (await (await getDb()).query(`select password_box from cs_agents where id = $1`, [ag])).rows[0];
  assert.ok(row.password_box.startsWith("v1:") && !row.password_box.includes("newcode678"));
  process.env.CARDS_SECRET_KEY = "another-key-000000000000";
  assert.equal(await store.getAgentCode(ag), null); // wrong key: nothing shown
  delete process.env.CARDS_SECRET_KEY;
  const old = await store.createAgent({ username: "No Key Agent", password: "nokey123" });
  assert.equal(await store.getAgentCode(old), null);
});

test("history says exactly what changed on an agent: phone, name, code", async () => {
  const ag = await store.createAgent({ username: "Edit Me", phone: "0911111111", password: "edit1234" });
  await store.updateAgent(ag, { username: "Edit Me", phone: "0922222222" });
  await store.updateAgent(ag, { username: "Edited", phone: "0922222222" });
  await store.setAgentPassword(ag, "edit5678");
  const h = (await store.listHistory({ agentId: ag })).map((e) => e.message);
  assert.equal(h[0], "تغيير رمز الوكيل Edited");
  assert.equal(h[1], "تغيير اسم الوكيل من Edit Me إلى Edited");
  assert.equal(h[2], "تغيير هاتف الوكيل Edit Me من 0911111111 إلى 0922222222");
  await store.updateAgent(ag, { username: "Edited", phone: "0922222222" }); // nothing changed: no line
  assert.equal((await store.listHistory({ agentId: ag })).length, h.length);
});

test("«اليوم»: since midnight in Libya, for history, wallet, refunds and sales", async () => {
  const ag = await store.createAgent({ username: "Today Agent", password: "today123" });
  await store.adjustWallet(ag, 1000, "topup", "now");
  await store.adjustWallet(ag, 500, "topup", "yesterday");
  const { getDb } = await import("../lib/db.js");
  const db = await getDb();
  await db.query(`update cs_wallet_tx set created_at = now() - interval '2 days' where agent_id = $1 and note = 'yesterday'`, [ag]);
  await db.query(`update cs_events set at = now() - interval '2 days' where agent_id = $1 and detail = 'yesterday'`, [ag]);
  assert.equal((await store.walletHistory(ag, 100, "today")).length, 1);
  assert.equal((await store.listHistory({ agentId: ag, period: "today" })).filter((e) => e.kind === "topup").length, 1);
  assert.equal((await store.listRefunds({ agentId: ag, period: "today" })).totals.n, 0);
  assert.ok(Number((await store.stats("today")).sales30) >= 0);
});

test("«غير متوفر»: the card stays in the list but cannot be bought until it is back", async () => {
  const ag = await store.createAgent({ username: "Stock Agent", password: "stock123" });
  const pid = await store.createProduct({ name: "Stock card", category: "x", description: "", price: 100 });
  await store.adjustWallet(ag, 1000, "topup", "");
  await store.setProductInStock(pid, false);
  const listed = (await store.listProducts()).find((p) => p.id === pid);
  assert.equal(listed.in_stock, false);
  await assert.rejects(store.placeOrder({ agentId: ag, productId: pid, quantity: 1, note: "", idempotencyKey: "st1" }), /غير متوفر/);
  assert.equal((await store.getAgent(ag)).balance, 1000);
  await store.setProductInStock(pid, true);
  await store.placeOrder({ agentId: ag, productId: pid, quantity: 1, note: "", idempotencyKey: "st2" });
  assert.equal((await store.getAgent(ag)).balance, 900);
  assert.ok((await store.listHistory({ group: "cards" })).some((e) => e.message === "الكرت غير متوفر: Stock card"));
});

test("agents log in with their name or their phone number (any format), phone numbers stay unique", async () => {
  const ag = await store.createAgent({ username: "Phone Agent", phone: "0923452299", password: "phone123" });
  assert.equal((await store.checkAgentLogin("Phone Agent", "phone123")).id, ag);
  assert.equal((await store.checkAgentLogin("0923452299", "phone123")).id, ag);
  assert.equal((await store.checkAgentLogin("+218 92 345 2299", "phone123")).id, ag);
  assert.equal((await store.checkAgentLogin("٠٩٢٣٤٥٢٢٩٩", "phone123")).id, ag);
  assert.equal((await store.checkAgentLogin("0923452299", "wrong")).ok, false);
  await assert.rejects(store.createAgent({ username: "Other Phone", phone: "00218923452299", password: "phone456" }), /نفس رقم الهاتف/);
  const other = await store.createAgent({ username: "Other Phone", phone: "0911112222", password: "phone456" });
  await assert.rejects(store.updateAgent(other, { username: "Other Phone", phone: "0923452299" }), /نفس رقم الهاتف/);
  assert.equal(store.phoneKey("0923452299"), "923452299");
  assert.equal(store.phoneKey("Soso12"), "");
});

test("login form with name + phone + code: all three must match", async () => {
  const ag = await store.createAgent({ username: "Three Fields", phone: "0915550011", password: "three123" });
  assert.equal((await store.checkAgentLogin("Three Fields", "three123", "0915550011")).id, ag);
  assert.equal((await store.checkAgentLogin("three fields", "three123", "+218915550011")).id, ag);
  assert.equal((await store.checkAgentLogin("Three Fields", "three123", "0915550099")).ok, false);
  assert.equal((await store.checkAgentLogin("Three Fields", "three123", "")).ok, false);
  assert.equal((await store.checkAgentLogin("Three Fields", "wrong", "0915550011")).ok, false);
});

test("«غير متوفر للكل»: every value of a company at once", async () => {
  const a = await store.createProduct({ name: "Bulk A", category: "x", description: "", price: 100 });
  const b = await store.createProduct({ name: "Bulk B", category: "x", description: "", price: 200 });
  assert.equal(await store.setProductsInStock([a, b], false), 2);
  assert.deepEqual([(await store.getProduct(a)).in_stock, (await store.getProduct(b)).in_stock], [false, false]);
  assert.equal(await store.setProductsInStock([a, b], true), 2);
  assert.equal((await store.getProduct(b)).in_stock, true);
});

test("undo a delete within 10 minutes: the card comes back exactly as it was", async () => {
  const id = await store.createProduct({ name: "Undo Me", category: "u", description: "keep", price: 777 });
  await store.setProductInStock(id, false);
  await store.deleteProduct(id);
  assert.equal(await store.getProduct(id), null);
  const [t] = await store.listRecentDeletes();
  assert.equal(t.label, "Undo Me");
  assert.ok(t.mins_left >= 9 && t.mins_left <= 10);
  assert.equal(await store.undoDelete(t.id), 1);
  const back = await store.getProduct(id);
  assert.deepEqual([back.name, Number(back.price), back.description, back.in_stock], ["Undo Me", 777, "keep", false]);
  await assert.rejects(store.undoDelete(t.id), /لا يمكن الاسترجاع/);
  // too late
  const id2 = await store.createProduct({ name: "Too Late", category: "u", description: "", price: 100 });
  await store.deleteProducts([id2]);
  const { getDb } = await import("../lib/db.js");
  await (await getDb()).query(`update cs_trash set at = now() - interval '11 minutes' where label = 'Too Late'`);
  assert.ok(!(await store.listRecentDeletes()).some((x) => x.label === "Too Late"));
  // hide all
  assert.equal(await store.setProductsActive([id], false), 1);
  assert.equal((await store.getProduct(id)).active, false);
});

test("a card without a price shows but cannot be bought until the owner sets one", async () => {
  const ag = await store.createAgent({ username: "NoPrice", phone: "0957771234", password: "secret9" });
  await store.adjustWallet(ag, 5000, "topup", "");
  const id = await store.createProduct({ name: "No price card", category: "", description: "", price: null });
  assert.equal((await store.getProduct(id)).price, null);
  await assert.rejects(store.placeOrder({ agentId: ag, productId: id, quantity: 1, note: "", idempotencyKey: "np1" }), /بدون سعر/);
  await store.setProductPrice(id, 700);
  const o = await store.placeOrder({ agentId: ag, productId: id, quantity: 1, note: "", idempotencyKey: "np2" });
  assert.equal(Number(o.total), 700);
  await store.setProductPrice(id, null);
  assert.equal((await store.getProduct(id)).price, null);
  assert.equal(await store.clearAllPrices() >= 1, true);
});

test("the owner's card order: companies in the order given, values kept in order", async () => {
  const a1 = await store.createProduct({ name: "Order A1", category: "", description: "", price: 100 });
  const a2 = await store.createProduct({ name: "Order A2", category: "", description: "", price: 200 });
  const b1 = await store.createProduct({ name: "Order B1", category: "", description: "", price: 300 });
  await store.saveCardOrder([[b1], [a1, a2]]);
  const names = (await store.listProducts({ includeHidden: true })).map((p) => p.name).filter((n) => n.startsWith("Order "));
  assert.deepEqual(names, ["Order B1", "Order A1", "Order A2"]);
  const all = await store.listProducts({ includeHidden: true });
  assert.equal(all.findIndex((p) => p.name === "Order B1"), 0);
  await assert.rejects(store.saveCardOrder([]), store.UserError);
});

test("ads: add a video and a picture, order, hide and delete; only shown ones are listed for the website", async () => {
  const vid = await store.createAd({ file: { bytes: new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), type: "video/mp4", size: 8 }, title: "عرض ببجي", subtitle: "خصم", buttonText: "تسوق الآن" });
  const img = await store.createAd({ file: { bytes: new Uint8Array([255, 216, 255]), type: "image/jpeg", size: 3 }, title: "", subtitle: "", buttonText: "" });
  await store.updateAdText(img, { title: "فري فاير", subtitle: "", buttonText: "اطلب", tabLabel: "فري فاير", tag: "متاح الآن", chips: "موبايل، PC, Xbox", familyKey: "freefire" });
  const saved = (await store.listAds()).find((x) => x.id === img);
  assert.equal(saved.chips, "موبايل,PC,Xbox");
  assert.equal(saved.family_key, "freefire");
  assert.equal(saved.tab_label, "فري فاير");
  await store.updateAdText(img, { title: "x", familyKey: "bad key!" });
  assert.equal((await store.listAds()).find((x) => x.id === img).family_key, "");
  let ads = await store.listAds();
  assert.deepEqual(ads.map((a) => a.id), [vid, img]);
  assert.match(ads[0].media_key, /^\/ads\/[0-9a-f-]{36}\.mp4$/);
  await store.moveAd(img, -1);
  assert.deepEqual((await store.listAds()).map((a) => a.id), [img, vid]);
  await store.setAdActive(img, false);
  assert.deepEqual((await store.listAds({ activeOnly: true })).map((a) => a.id), [vid]);
  await assert.rejects(store.createAd({ file: { bytes: new Uint8Array(1), type: "application/pdf", size: 1 } }), store.UserError);
  await assert.rejects(store.createAd({ file: { bytes: new Uint8Array(1), type: "video/mp4", size: store.MAX_AD_VIDEO + 1 } }), store.UserError);
  await store.deleteAd(img);
  await store.deleteAd(vid);
  assert.equal((await store.listAds()).length, 0);
});

test("statistics: sales net of refunds, cards sold, top cards and agents, a series to draw", async () => {
  const ag = await store.createAgent({ username: "StatsAgent", phone: "0944440001", password: "secret7" });
  await store.adjustWallet(ag, 100000, "topup", "");
  const pid = await store.createProduct({ name: "Stats card", category: "", description: "", price: 500 });
  const o = await store.placeOrder({ agentId: ag, productId: pid, quantity: 3, note: "", idempotencyKey: "st1" });
  await store.deliverOrder(o.id, ["A", "B"], "");
  await store.refundMissing(o.id, "");
  const s = await store.ownerStats("week");
  assert.ok(Number(s.sales) >= 1000);
  assert.ok(s.top.some((t) => t.name === "Stats card" && t.qty === 2 && Number(t.sales) === 1000));
  assert.ok(s.topAgents.some((a) => a.name === "StatsAgent"));
  assert.equal(s.unit, "day");
  assert.ok(s.series.length >= 7 && s.series.some((r) => Number(r.sales) >= 1000));
  const allTime = await store.ownerStats("");
  assert.equal(allTime.unit, "month");
  assert.equal((await store.ownerStats("today")).unit, "hour");
});

test("an agent's own statistics count only that agent", async () => {
  const a = await store.createAgent({ username: "StatsA", phone: "0944440011", password: "secret7" });
  const b = await store.createAgent({ username: "StatsB", phone: "0944440012", password: "secret7" });
  await store.adjustWallet(a, 50000, "topup", "");
  await store.adjustWallet(b, 50000, "topup", "");
  const pid = await store.createProduct({ name: "Own stats card", category: "", description: "", price: 300 });
  const oa = await store.placeOrder({ agentId: a, productId: pid, quantity: 2, note: "", idempotencyKey: "os1" });
  await store.deliverOrder(oa.id, ["X", "Y"], "");
  const ob = await store.placeOrder({ agentId: b, productId: pid, quantity: 1, note: "", idempotencyKey: "os2" });
  await store.deliverOrder(ob.id, ["Z"], "");
  await store.placeOrder({ agentId: a, productId: pid, quantity: 1, note: "", idempotencyKey: "os3" });
  for (const period of ["", "week"]) {
    const s = await store.ownerStats(period, { agentId: a });
    assert.equal(Number(s.sales), 600);
    assert.equal(s.cards, 2);
    assert.equal(s.pending, 1);
    assert.equal(Number(s.topups), 50000);
    assert.equal(Number(s.wallets), 50000 - 600 - 300);
    assert.deepEqual(s.topAgents.map((x) => x.name), ["StatsA"]);
    assert.equal(s.series.reduce((n, r) => n + Number(r.sales), 0), 600);
  }
});
