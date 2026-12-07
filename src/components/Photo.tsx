import Image, { type ImageProps } from "next/image";

/**
 * Image wrapper. Uploaded photos (Neon bucket URLs, or /api/img/ locally)
 * are already resized in the browser before upload, so they skip the
 * optimizer and load straight from storage.
 */
export function Photo({ src, alt, ...rest }: ImageProps & { src: string }) {
  const uploaded = src.startsWith("http") || src.startsWith("/api/img/");
  return <Image src={src} alt={alt} unoptimized={uploaded} {...rest} />;
}
