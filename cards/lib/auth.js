import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./db.js";
import { getAgent, getOwner } from "./store.js";

/**
 * Server-side sessions. The cookie holds only a random id; the database keeps its SHA-256.
 * One cookie per role so the owner and agent sessions are never mixed up.
 */
const COOKIE = { owner: "cs_owner", agent: "cs_agent" };
const TTL = { owner: 12 * 3600, agent: 30 * 86400 };

function sha(s) {
  return crypto.createHash("sha256").update(s).digest("hex");
}

function secure() {
  return process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1";
}

export async function startSession(role, subjectId) {
  const raw = crypto.randomBytes(32).toString("base64url");
  const db = await getDb();
  await db.query(
    `insert into cs_sessions(id_hash, role, subject_id, expires_at) values ($1,$2,$3, now() + make_interval(secs => $4::int))`,
    [sha(raw), role, subjectId, TTL[role]],
  );
  await db.query(`delete from cs_sessions where expires_at < now()`);
  const jar = await cookies();
  jar.set(COOKIE[role], raw, {
    httpOnly: true,
    secure: secure(),
    sameSite: "lax",
    path: "/",
    maxAge: TTL[role],
  });
}

async function sessionSubject(role) {
  const jar = await cookies();
  const raw = jar.get(COOKIE[role])?.value;
  if (!raw || raw.length > 100) return null;
  const db = await getDb();
  const r = await db.query(`select subject_id from cs_sessions where id_hash = $1 and role = $2 and expires_at > now()`, [sha(raw), role]);
  return r.rows[0]?.subject_id || null;
}

export async function endSession(role) {
  const jar = await cookies();
  const raw = jar.get(COOKIE[role])?.value;
  if (raw) {
    const db = await getDb();
    await db.query(`delete from cs_sessions where id_hash = $1`, [sha(raw)]);
  }
  jar.delete(COOKIE[role]);
}

/** The logged-in owner, or a redirect to the owner login page. */
export async function requireOwner() {
  const id = await sessionSubject("owner");
  const owner = id ? await getOwner(id) : null;
  if (!owner) redirect("/owner/login");
  return owner;
}

/** The logged-in, active agent, or a redirect to the agent login page. */
export async function requireAgent(next) {
  const id = await sessionSubject("agent");
  const agent = id ? await getAgent(id) : null;
  if (!agent || !agent.active) redirect(next ? `/agent/login?next=${encodeURIComponent(next)}` : "/agent/login");
  return agent;
}

export async function currentOwnerId() {
  return sessionSubject("owner");
}
export async function currentAgentId() {
  return sessionSubject("agent");
}

/** Client IP for login throttling (Vercel sets x-forwarded-for). */
export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}
