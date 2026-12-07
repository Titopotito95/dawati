import { getProductImage } from "@/lib/store";

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const img = await getProductImage(id);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(img.body, {
    headers: {
      "Content-Type": img.type,
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
