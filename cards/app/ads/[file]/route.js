import { getMedia, mediaResponse } from "@/lib/media";

export const dynamic = "force-dynamic";

/** Ad videos and pictures (on Cloudflare cf-entry.mjs answers these first, straight from KV). */
export async function GET(request, { params }) {
  const { file } = await params;
  if (!/^[0-9a-f-]{36}\.(mp4|webm|mov|jpg|png|webp)$/i.test(file || "")) return new Response("Not found", { status: 404 });
  const m = await getMedia(`/ads/${file}`);
  if (!m) return new Response("Not found", { status: 404 });
  return mediaResponse(request, m.bytes, m.mime);
}
