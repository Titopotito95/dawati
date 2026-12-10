/**
 * Cloudflare entry point. Static files (/_next/static/…, /cards/…) are packed into the Worker
 * (scripts/embed-static.mjs) and served here, with Workers KV as a fallback; every other
 * request goes to the Next.js app built by OpenNext.
 */
import openNext from "./.open-next/worker.js";
import EMBEDDED from "./.open-next/static-files.mjs";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const TYPES = {
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  woff2: "font/woff2",
  json: "application/json",
  txt: "text/plain; charset=utf-8",
};

async function fromKv(env, pathname, version) {
  const key = decodeURIComponent(pathname);
  let value = EMBEDDED[key] || null;
  // Card pictures are stored once per version (/cards/brand-x.webp?v=6), so a new picture never
  // comes from a Cloudflare location's cached copy of the old one.
  if (!value && env.STATIC && version && /^\d{1,6}$/.test(version)) {
    value = await env.STATIC.get(`${key}?v=${version}`, { type: "arrayBuffer", cacheTtl: 3600 });
  }
  if (!value && env.STATIC) value = await env.STATIC.get(key, { type: "arrayBuffer", cacheTtl: 300 });
  if (!value) return null;
  const ext = key.split(".").pop().toLowerCase();
  return new Response(value, {
    headers: {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "Cache-Control": key.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const isStatic = (p) => p.startsWith("/_next/static/") || p.startsWith("/cards/") || p === "/favicon.ico";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if ((request.method === "GET" || request.method === "HEAD") && isStatic(url.pathname)) {
      return (await fromKv(env, url.pathname, url.searchParams.get("v"))) || new Response("Not found", { status: 404 });
    }
    const ASSETS = { fetch: async (r) => (await fromKv(env, new URL(r.url ?? r).pathname)) || new Response("Not found", { status: 404 }) };
    return openNext.fetch(request, { ...env, ASSETS }, ctx);
  },
};
