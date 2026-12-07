import { readLocalImage } from "@/lib/images";

/** Local-dev fallback for photos when Neon Object Storage isn't configured. */
export async function GET(_req: Request, ctx: RouteContext<"/api/img/[...key]">) {
  const { key } = await ctx.params;
  const img = await readLocalImage(key.join("/"));
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(img.data, {
    headers: {
      "Content-Type": img.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
