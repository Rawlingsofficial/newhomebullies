import { isAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/images";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Please log in again." }, { status: 401 });
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No photo received." }, { status: 400 });
  }
  if (!TYPES.has(file.type)) {
    return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "That photo is too large (max 5 MB)." }, { status: 400 });
  }
  try {
    const url = await saveImage(await file.arrayBuffer(), file.type);
    return Response.json({ url });
  } catch (err) {
    console.error("upload failed", err);
    return Response.json({ error: "Could not save the photo. Try again." }, { status: 500 });
  }
}
