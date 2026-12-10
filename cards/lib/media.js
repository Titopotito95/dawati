import { getDb } from "./db.js";

/**
 * Ad files (videos and pictures). On Cloudflare they go to Workers KV (fast, cached near the
 * visitor, served by cf-entry.mjs); without KV (local runs, tests) they go to the database.
 */
async function kv() {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    return getCloudflareContext()?.env?.STATIC || null;
  } catch {
    return null;
  }
}

export async function putMedia(key, bytes, mime) {
  const store = await kv();
  if (store) {
    await store.put(key, bytes, { metadata: { type: mime } });
    return;
  }
  const db = await getDb();
  await db.query(
    `insert into cs_ad_media(key, mime, bytes) values ($1, $2, $3)
     on conflict (key) do update set mime = excluded.mime, bytes = excluded.bytes`,
    [key, mime, Buffer.from(bytes)],
  );
}

export async function getMedia(key) {
  const store = await kv();
  if (store) {
    const r = await store.getWithMetadata(key, { type: "arrayBuffer", cacheTtl: 86400 });
    return r?.value ? { bytes: new Uint8Array(r.value), mime: r.metadata?.type || "application/octet-stream" } : null;
  }
  const db = await getDb();
  const row = (await db.query(`select mime, bytes from cs_ad_media where key = $1`, [key])).rows[0];
  return row ? { bytes: new Uint8Array(row.bytes), mime: row.mime } : null;
}

export async function deleteMedia(key) {
  const store = await kv();
  if (store) {
    await store.delete(key).catch(() => undefined);
    return;
  }
  const db = await getDb();
  await db.query(`delete from cs_ad_media where key = $1`, [key]);
}

/** A file answer that honours Range requests (iPhone and iPad need them to play a video). */
export function mediaResponse(request, bytes, mime) {
  const total = bytes.byteLength;
  const headers = {
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
    let end = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
    if (start >= total || start > end) {
      return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${total}` } });
    }
    return new Response(bytes.slice(start, end + 1), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(bytes, { headers: { ...headers, "Content-Length": String(total) } });
}
