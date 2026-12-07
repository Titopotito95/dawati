import { getProductImage } from "@/lib/store";

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const img = await getProductImage(id);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(img.image), {
    headers: {
      "Content-Type": img.image_type || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
