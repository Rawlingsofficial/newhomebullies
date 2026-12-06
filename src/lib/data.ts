import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { store } from "./db";

export const SITE_TAG = "site";

/**
 * Everything the public site shows. Cached so visitors don't wake the
 * database on every page view; the admin clears the cache on each save.
 */
export async function getSiteData() {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_TAG);
  return store.read();
}

/** Uncached read for the admin, which always needs the latest values. */
export function getSiteDataFresh() {
  return store.read();
}
