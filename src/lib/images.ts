import "server-only";
import { getStore } from "@netlify/blobs";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Uploaded photos. On Netlify they go to Netlify Blobs (free, no extra
 * service). Locally they go to .data/uploads. Either way they are served
 * from /api/img/<key>.
 */

const STORE = "photos";
const localDir = path.join(process.cwd(), ".data", "uploads");
export const IMG_PREFIX = "/api/img/";

function blobStore() {
  try {
    return getStore({ name: STORE, consistency: "strong" });
  } catch {
    return null; // not running on Netlify
  }
}

const safeKey = (key: string) => /^[a-zA-Z0-9._-]+$/.test(key);

export async function saveImage(
  data: ArrayBuffer,
  contentType: string,
): Promise<string> {
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const blobs = blobStore();
  if (blobs) {
    await blobs.set(key, data, { metadata: { contentType } });
  } else {
    await fs.mkdir(localDir, { recursive: true });
    await fs.writeFile(path.join(localDir, key), Buffer.from(data));
  }
  return IMG_PREFIX + key;
}

export async function readImage(
  key: string,
): Promise<{ data: ArrayBuffer; contentType: string } | null> {
  if (!safeKey(key)) return null;
  const blobs = blobStore();
  if (blobs) {
    const res = await blobs.getWithMetadata(key, { type: "arrayBuffer" });
    if (!res) return null;
    return {
      data: res.data,
      contentType: String(res.metadata.contentType ?? "image/jpeg"),
    };
  }
  try {
    const buf = await fs.readFile(path.join(localDir, key));
    const ext = path.extname(key);
    const contentType =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return {
      data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
      contentType,
    };
  } catch {
    return null;
  }
}

/** Delete uploaded photos that are no longer used. Static /images/ are left alone. */
export async function deleteImages(urls: string[]) {
  const blobs = blobStore();
  for (const url of urls) {
    if (!url.startsWith(IMG_PREFIX)) continue;
    const key = url.slice(IMG_PREFIX.length);
    if (!safeKey(key)) continue;
    try {
      if (blobs) await blobs.delete(key);
      else await fs.unlink(path.join(localDir, key));
    } catch {
      // already gone
    }
  }
}
