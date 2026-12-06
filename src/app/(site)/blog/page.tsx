import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { ArrowRight } from "@/components/icons";
import { formatDate, posts, readMinutes } from "@/content/blog";

export const metadata: Metadata = {
  title: "Blog: American Bully Tips & Guides",
  description:
    "Guides for American Bully owners and future owners: sizes, choosing a breeder, feeding, training, health and more.",
};

export default function BlogIndex() {
  const [featured, ...rest] = posts;
  return (
    <>
      <section className="grain bg-ink text-cream">
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-8 lg:pb-20 lg:pt-40">
          <p className="eyebrow">The Bully Blog</p>
          <h1 className="display mt-5 max-w-3xl text-5xl sm:text-7xl">
            Tips, guides and <span className="text-gold-gradient">bully know-how</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/65">
            Everything we wish every new bully owner knew, from picking the right size to
            the first week at home.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid overflow-hidden rounded-[2rem] border border-line bg-white lg:grid-cols-2"
        >
          <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-96">
            <Image
              src={featured.image}
              alt={featured.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="font-mono text-[0.7rem] uppercase tracking-widest text-brown-600">
              Latest · {featured.category}
            </p>
            <h2 className="display mt-4 text-3xl sm:text-4xl">{featured.title}</h2>
            <p className="mt-4 text-muted">{featured.excerpt}</p>
            <p className="mt-8 inline-flex items-center gap-2 font-medium text-ink">
              Read the guide <ArrowRight width={16} height={16} />
            </p>
            <p className="mt-3 text-xs text-muted">
              {formatDate(featured.date)} · {readMinutes(featured)} min read
            </p>
          </div>
        </Link>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>
    </>
  );
}
