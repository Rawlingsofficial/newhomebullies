import Image, { type ImageProps } from "next/image";

/**
 * Image wrapper. Uploaded photos (/api/img/...) are already resized in the
 * browser before upload, so they skip the optimizer.
 */
export function Photo({ src, alt, ...rest }: ImageProps & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={src.startsWith("/api/img/")} {...rest} />;
}
