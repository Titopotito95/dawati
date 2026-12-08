import path from "node:path";
import fs from "node:fs";
import { MIGRATIONS } from "./migrations.js";
import { seedOnce, ownerFromEnv } from "./seed.js";

/**
 * Database layer.
 *  - Production: PostgreSQL (Supabase) through DATABASE_URL / POSTGRES_URL, on a Node server
 *    (shared pool) or on Cloudflare Workers (a short connection per query / transaction).
 *  - Local: embedded PostgreSQL (PGlite) in .data/pglite, zero setup, one process only.
 *  - Tests: in-memory PGlite (CARDS_TEST=1).
 * Every table is prefixed cs_ so this app can never collide with Dawati's tables,
 * even if both apps were pointed at the same database by mistake.
 *
 * db.query(sql, params) → { rows, rowCount }
 * db.tx(async (q) => …)  → runs in one transaction (rolled back if it throws)
 */

const g = globalThis;

/** Connection settings for node-postgres (Supabase / Neon need TLS; sslmode in the URL is replaced). */
function pgConfig(rawUrl) {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(rawUrl);
  const u = new URL(rawUrl);
  const noTls = u.searchParams.get("sslmode") === "disable";
  u.searchParams.delete("sslmode");
  return { connectionString: u.toString(), ssl: local || noTls ? undefined : { rejectUnauthorized: false } };
}

const wrap = (c) => ({
  async query(sql, params) {
    const r = await c.query(sql, params);
    return { rows: r.rows, rowCount: r.rowCount ?? 0 };
  },
});

async function inTx(client, fn) {
  await client.query("BEGIN");
  try {
    const out = await fn(wrap(client));
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}

/**
 * Migrations + ready-made cards + owner account, in one transaction holding an advisory lock,
 * so several server instances starting at once never apply one twice.
 */
async function migratePg(c) {
  await inTx(c, async (q) => {
    await q.query("select pg_advisory_xact_lock(55120301)");
    await q.query(`create table if not exists cs_migrations (id text primary key, applied_at timestamptz not null default now())`);
    const done = new Set((await q.query("select id from cs_migrations")).rows.map((r) => r.id));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await q.query(m.sql);
      await q.query("insert into cs_migrations(id) values ($1)", [m.id]);
    }
    if (process.env.CARDS_TEST !== "1") {
      await seedOnce(q);
      await ownerFromEnv(q);
    }
  });
}

/** A normal Node server (Vercel, local): one shared connection pool. */
async function createPg(rawUrl) {
  const pg = (await import("pg")).default;
  pg.types.setTypeParser(20, (v) => Number(v)); // bigint → number (amounts are cents)
  const pool = new pg.Pool({ ...pgConfig(rawUrl), max: Number(process.env.DATABASE_POOL_MAX || 5) });
  const c = await pool.connect();
  try {
    await migratePg(c);
  } finally {
    c.release();
  }
  return {
    kind: "pg",
    ...wrap(pool),
    async tx(fn) {
      const client = await pool.connect();
      try {
        return await inTx(client, fn);
      } finally {
        client.release();
      }
    },
  };
}

/**
 * Cloudflare Workers: a connection may not outlive the request that opened it, so each query or
 * transaction opens its own short connection (Supabase's pooler keeps that cheap).
 */
async function createPgWorkers(rawUrl) {
  const pg = (await import("pg")).default;
  pg.types.setTypeParser(20, (v) => Number(v));
  const config = pgConfig(rawUrl);
  let migrated = false;
  async function run(fn) {
    const c = new pg.Client(config);
    try {
      await c.connect();
    } catch (e) {
      // The message never holds the password; it says why the database refused (wrong user, password, host...).
      console.error("cards: database connection failed:", e?.code ?? "", e?.message ?? String(e));
      throw e;
    }
    try {
      if (!migrated) {
        await migratePg(c).catch((e) => {
          console.error("cards: database setup failed:", e?.code ?? "", e?.message ?? String(e));
          throw e;
        });
        migrated = true;
      }
      return await fn(c);
    } finally {
      await c.end().catch(() => undefined);
    }
  }
  return {
    kind: "pg-workers",
    query: (sql, params) => run((c) => wrap(c).query(sql, params)),
    tx: (fn) => run((c) => inTx(c, fn)),
  };
}

const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

async function createPglite() {
  const pkg = "@electric-sql/pglite"; // loaded only locally, never bundled for Cloudflare
  const { PGlite } = await import(/* webpackIgnore: true */ pkg);
  let dataDir;
  if (process.env.CARDS_TEST !== "1") {
    dataDir = process.env.PGLITE_DIR || path.join(process.cwd(), ".data", "pglite");
    fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  }
  const pg = dataDir ? new PGlite(dataDir) : new PGlite();
  await pg.waitReady;
  const wrap = (c) => ({
    async query(sql, params) {
      const r = await c.query(sql, params ?? []);
      return { rows: r.rows, rowCount: r.affectedRows || r.rows.length };
    },
  });
  // PGlite runs one statement at a time; transactions are serialised by a simple queue.
  let chain = Promise.resolve();
  const db = {
    kind: "pglite",
    ...wrap(pg),
    tx(fn) {
      const run = chain.then(() => pg.transaction((t) => fn(wrap(t))));
      chain = run.catch(() => undefined);
      return run;
    },
  };
  await pg.exec(`create table if not exists cs_migrations (id text primary key, applied_at timestamptz not null default now())`);
  const done = new Set((await pg.query("select id from cs_migrations")).rows.map((r) => r.id));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    await pg.exec(`begin;\n${m.sql}\ninsert into cs_migrations(id) values ('${m.id}');\ncommit;`);
  }
  if (process.env.CARDS_TEST !== "1") {
    await db.tx(async (q) => {
      await seedOnce(q);
      await ownerFromEnv(q);
    });
  }
  return db;
}

export function getDb() {
  if (!g.__cardsDb) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url && process.env.NODE_ENV === "production" && process.env.ALLOW_EMBEDDED_DB !== "1") {
      throw new Error("DATABASE_URL is required in production.");
    }
    const make = url && process.env.CARDS_TEST !== "1" ? (onWorkers ? createPgWorkers : createPg) : null;
    g.__cardsDb = (make ? make(url) : createPglite()).catch((e) => {
      g.__cardsDb = undefined;
      throw e;
    });
  }
  return g.__cardsDb;
}

/** Tests only: forget the singleton so the next getDb() starts a fresh in-memory database. */
export function resetDbForTests() {
  g.__cardsDb = undefined;
}
