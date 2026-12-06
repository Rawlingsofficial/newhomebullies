import { posts1 } from "./posts-1";
import { posts2 } from "./posts-2";
import type { Post } from "./types";

export type { Post };

export const posts: Post[] = [...posts1, ...posts2].sort((a, b) => b.date.localeCompare(a.date));

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function readMinutes(post: Post) {
  return Math.max(2, Math.round(post.body.split(/\s+/).length / 220));
}
