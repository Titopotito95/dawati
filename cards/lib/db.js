import path from "node:path";
import fs from "node:fs";
import { MIGRATIONS } from "./migrations.js";
import { seedOnce, ownerFromEnv } from "./seed.js";

/**
 * Database layer.
 *  - Production: PostgreSQL (Neon on Vercel) through DATABASE_URL / POSTGRES_URL.
 *  - Local: embedded PostgreSQL (PGlite) in .data/pglite, zero setup, one process only.
 *  - Tests: in-memory PGlite (CARDS_TEST=1).
 * Every table is prefixed cs_ so this app can never collide with Dawati's tables,
 * even if both apps were pointed at the same database by mistake.
 *
 * db.query(sql, params) → { rows, rowCount }
 * db.tx(async (q) => …)  → runs in one transaction (rolled back if it throws)
 */

const g = globalThis;

async function createPg(rawUrl) {
  const pg = (await import("pg")).default;
  pg.types.setTypeParser(20, (v) => Number(v)); // bigint → number (amounts are cents)
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(rawUrl);
  const u = new URL(rawUrl);
  u.searchParams.delete("sslmode");
  const pool = new pg.Pool({
    connectionString: u.toString(),
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    ssl: local ? undefined : { rejectUnauthorized: false },
  });
  const wrap = (c) => ({
    async query(sql, params) {
      const r = await c.query(sql, params);
      return { rows: r.rows, rowCount: r.rowCount ?? 0 };
    },
  });
  const db = {
    kind: "pg",
    ...wrap(pool),
    async tx(fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const out = await fn(wrap(client));
        await client.query("COMMIT");
        return out;
      } catch (e) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw e;
      } finally {
        client.release();
      }
    },
  };
  // Migrations under an advisory lock so several serverless instances never apply one twice.
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("select pg_advisory_xact_lock(55120301)");
    await c.query(`create table if not exists cs_migrations (id text primary key, applied_at timestamptz not null default now())`);
    const done = new Set((await c.query("select id from cs_migrations")).rows.map((r) => r.id));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await c.query(m.sql);
      await c.query("insert into cs_migrations(id) values ($1)", [m.id]);
    }
    if (process.env.CARDS_TEST !== "1") {
      const q = { query: (s, p) => c.query(s, p) };
      await seedOnce(q);
      await ownerFromEnv(q);
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  } finally {
    c.release();
  }
  return db;
}

async function createPglite() {
  const { PGlite } = await import("@electric-sql/pglite");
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
    g.__cardsDb = (url && process.env.CARDS_TEST !== "1" ? createPg(url) : createPglite()).catch((e) => {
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
