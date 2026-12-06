import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogBody } from "@/components/BlogBody";
import { PostCard } from "@/components/PostCard";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { formatDate, getPost, posts, readMinutes } from "@/content/blog";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, images: [post.image], type: "article" },
  };
}

export default async function BlogPost({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const related = posts.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, 3);
  const more = related.length >= 3 ? related : [...related, ...posts.filter((p) => p.slug !== post.slug && !related.includes(p))].slice(0, 3);

  return (
    <>
      <header className="grain bg-ink text-cream">
        <div className="mx-auto max-w-3xl px-5 pb-14 pt-32 sm:px-8 lg:pt-40">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-cream/60 hover:text-gold-light">
            <ArrowLeft width={16} height={16} /> All posts
          </Link>
          <p className="eyebrow mt-8">{post.category}</p>
          <h1 className="display mt-4 text-4xl sm:text-6xl">{post.title}</h1>
          <p className="mt-6 text-sm text-cream/55">
            {formatDate(post.date)} · {readMinutes(post)} min read
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="relative -mt-2 aspect-[16/9] overflow-hidden rounded-[2rem] bg-paper">
          <Image src={post.image} alt={post.imageAlt} fill priority sizes="(min-width: 1024px) 56rem, 100vw" className="object-cover" />
        </div>
      </div>

      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <p className="mb-10 text-xl leading-relaxed text-ink">{post.excerpt}</p>
        <BlogBody body={post.body} />

        <div className="mt-16 rounded-[2rem] bg-ink p-8 text-cream sm:p-10">
          <p className="display text-3xl">Looking for your next bully?</p>
          <p className="mt-3 text-cream/65">See who&apos;s available now, or send us a message with any questions.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#puppies" className="btn btn-gold">
              See available puppies <ArrowRight width={16} height={16} />
            </Link>
            <Link href="/#contact" className="btn btn-ghost-dark">Contact us</Link>
          </div>
        </div>
      </article>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <h2 className="display text-3xl">Keep reading</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
