import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Uploaded photos.
 *
 * With Neon Object Storage configured (AWS_* env vars from `neon deploy`),
 * photos go to the public-read `uploads` bucket and are shown straight from
 * the bucket URL. Without it (local dev before Neon is set up) they go to
 * .data/uploads and are served from /api/img/<key>.
 */

export const BUCKET = "uploads";
export const LOCAL_PREFIX = "/api/img/";

/*
 * Storage settings. `neon deploy` writes them as AWS_* names (used locally).
 * On Netlify the server runs on AWS Lambda, which sets its own AWS_ACCESS_KEY_ID,
 * AWS_SECRET_ACCESS_KEY and AWS_REGION, so there they are set as NEON_STORAGE_*
 * instead. The NEON_STORAGE_* names win when both exist.
 */
const env = process.env;
const endpoint = (env.NEON_STORAGE_ENDPOINT || env.AWS_ENDPOINT_URL_S3)?.replace(/\/+$/, "");
const accessKeyId = env.NEON_STORAGE_ACCESS_KEY_ID || env.AWS_ACCESS_KEY_ID;
const secretAccessKey = env.NEON_STORAGE_SECRET_ACCESS_KEY || env.AWS_SECRET_ACCESS_KEY;
const region = env.NEON_STORAGE_REGION || env.AWS_REGION || "us-east-2";

export const hasObjectStorage = Boolean(endpoint && accessKeyId && secretAccessKey);

/** Public URL prefix for objects in the bucket. */
export const bucketPrefix = endpoint ? `${endpoint}/${BUCKET}/` : null;

let s3: S3Client | null = null;
function client() {
  if (!s3) {
    s3 = new S3Client({
      endpoint,
      region,
      credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
      forcePathStyle: true, // required by Neon Object Storage
    });
  }
  return s3;
}

const localDir = path.join(process.cwd(), ".data", "uploads");
const safeKey = (key: string) => /^[a-zA-Z0-9._/-]+$/.test(key) && !key.includes("..");

/** Is this a photo URL the app itself produced (or a bundled /images/ file)? */
export function isOwnPhotoUrl(url: string) {
  return (
    url.startsWith("/images/") ||
    url.startsWith(LOCAL_PREFIX) ||
    (bucketPrefix !== null && url.startsWith(bucketPrefix))
  );
}

function keyFromUrl(url: string): string | null {
  let key: string | null = null;
  if (bucketPrefix && url.startsWith(bucketPrefix)) key = url.slice(bucketPrefix.length);
  else if (url.startsWith(LOCAL_PREFIX)) key = url.slice(LOCAL_PREFIX.length);
  return key && safeKey(key) ? key : null;
}

export async function saveImage(data: ArrayBuffer, contentType: string): Promise<string> {
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  // A new key per upload, so the file at a URL never changes and can be cached forever.
  const key = `photos/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  if (hasObjectStorage) {
    await client().send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: new Uint8Array(data),
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return bucketPrefix + key;
  }

  const file = path.join(localDir, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(data));
  return LOCAL_PREFIX + key;
}

/** Only used for the local fallback at /api/img/<key>. */
export async function readLocalImage(
  key: string,
): Promise<{ data: ArrayBuffer; contentType: string } | null> {
  if (!safeKey(key)) return null;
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

/** Delete uploaded photos that are no longer used. Bundled /images/ are left alone. */
export async function deleteImages(urls: string[]) {
  for (const url of urls) {
    const key = keyFromUrl(url);
    if (!key) continue;
    try {
      if (url.startsWith(LOCAL_PREFIX)) await fs.unlink(path.join(localDir, key));
      else if (hasObjectStorage) await client().send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
    } catch (err) {
      console.error("could not delete photo", key, err);
    }
  }
}
