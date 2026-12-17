import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "./icons";
import { formatDate, readMinutes, type Post } from "@/content/blog";

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-shadow hover:shadow-[0_20px_50px_-20px_rgba(59,38,22,0.45)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-paper">
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[0.68rem] uppercase tracking-widest text-brown-600">{post.category}</p>
        <h3 className="mt-3 font-display text-xl font-bold leading-snug tracking-tight group-hover:text-brown-700">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          <p className="text-xs text-muted">
            {formatDate(post.date)} · {readMinutes(post)} min read
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brown-700 group-hover:text-ink">
            Read More <ArrowRight width={14} height={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}
