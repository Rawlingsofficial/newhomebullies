import { readImage } from "@/lib/images";

export async function GET(_req: Request, ctx: RouteContext<"/api/img/[key]">) {
  const { key } = await ctx.params;
  const img = await readImage(key);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(img.data, {
    headers: {
      "Content-Type": img.contentType,
      // Keys are unique per upload, so the file never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
