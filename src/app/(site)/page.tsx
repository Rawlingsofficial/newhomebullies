import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Photo } from "@/components/Photo";
import { PostCard } from "@/components/PostCard";
import { PuppyCard } from "@/components/PuppyCard";
import { Stars } from "@/components/Stars";
import { posts } from "@/content/blog";
import {
  ArrowRight,
  HeartIcon,
  HomeIcon,
  MailIcon,
  MessageIcon,
  PhoneIcon,
  PinIcon,
  ShieldIcon,
} from "@/components/icons";
import { getSiteData } from "@/lib/data";
import { CONTACT_EMAIL } from "@/lib/email";
import { mapsHref, phoneHref } from "@/lib/format";
import type { Parent, Review, Settings } from "@/lib/types";

const families = [
  { src: "/images/family-1.jpg", w: 750, h: 1080 },
  { src: "/images/family-4.jpg", w: 591, h: 570 },
  { src: "/images/family-2.jpg", w: 591, h: 569 },
  { src: "/images/family-5.jpg", w: 814, h: 960 },
  { src: "/images/family-6.jpg", w: 591, h: 525 },
  { src: "/images/family-3.jpg", w: 591, h: 527 },
  { src: "/images/family-7.jpg", w: 1080, h: 794 },
];

export default async function Home() {
  const { puppies, parents, reviews, settings } = await getSiteData();
  const listed = puppies.filter((p) => p.status !== "sold");
  const availableCount = puppies.filter((p) => p.status === "available").length;
  const tel = phoneHref(settings.phone);

  return (
    <>
      {/* ------------------------------------------------------- Hero */}
      <section className="grain relative overflow-hidden bg-ink text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[42rem] w-[42rem] rounded-full bg-brown-700/50 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-60 -left-40 h-[30rem] w-[30rem] rounded-full bg-gold/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-32">
          <div>
            <p className="eyebrow">American Bully Puppies</p>
            <h1 className="display mt-6 text-[clamp(3rem,6.4vw,5.6rem)]">
              Built thick.
              <br />
              <span className="text-gold-gradient">Raised right.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream/70">
              Big heads, big bone and even bigger hearts. Our puppies are raised in our home
              with love and attention, and they&apos;re ready to join yours.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="#puppies" className="btn btn-gold">
                See available puppies
                <ArrowRight width={16} height={16} />
              </Link>
              {tel && (
                <a href={`sms:${tel}`} className="btn btn-ghost-dark">
                  <MessageIcon width={16} height={16} />
                  Text us
                </a>
              )}
            </div>
            {availableCount > 0 && (
              <p className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-line-dark px-4 py-2 text-sm text-cream/80">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
                </span>
                {availableCount} {availableCount === 1 ? "puppy" : "puppies"} available now
              </p>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-gold/30 shadow-2xl shadow-black/60">
              <Image
                src="/images/ghost-2.jpg"
                alt="Ghost, our lilac tri American Bully sire"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="object-cover object-[60%_center]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-6 pt-24">
                <p className="eyebrow">Our sire</p>
                <p className="display mt-1 text-4xl">Ghost</p>
              </div>
            </div>
            <div className="absolute -bottom-8 -left-6 hidden w-40 overflow-hidden rounded-2xl border-4 border-ink shadow-xl sm:block lg:-left-12 lg:w-48">
              <div className="relative aspect-[5/6]">
                <Image
                  src="/images/tri-pocket.jpg"
                  alt="Tri color American Bully"
                  fill
                  sizes="12rem"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------- Value strip */}
      <section className="border-y border-line-dark bg-brown-900 text-cream">
        <div className="mx-auto grid max-w-7xl gap-px bg-line-dark sm:grid-cols-3">
          {[
            {
              icon: HomeIcon,
              title: "Raised in our home",
              text: "Our pups grow up around people, everyday noise and plenty of handling.",
            },
            {
              icon: ShieldIcon,
              title: "Structure & temperament",
              text: "We pair our dogs for build, bone and a calm, friendly personality.",
            },
            {
              icon: HeartIcon,
              title: "Here after pickup",
              text: "Questions about food, training or settling in? Just call.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4 bg-brown-900 px-6 py-8 sm:px-8">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Icon />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-cream/65">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------- Puppies */}
      <section id="puppies" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow !text-brown-600">Available now</p>
            <h2 className="display mt-4 text-5xl sm:text-6xl">Meet the puppies</h2>
          </div>
          <p className="max-w-md text-muted">
            Tap a puppy to see more photos and details. When you find the one, give us a call
            or send a text to set up a visit.
          </p>
        </div>

        {listed.length > 0 ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listed.map((p) => (
              <PuppyCard key={p.id} puppy={p} />
            ))}
          </div>
        ) : (
          <div className="mt-14 grid overflow-hidden rounded-[2rem] bg-ink text-cream md:grid-cols-2">
            <div className="relative min-h-72">
              <Image
                src="/images/litter.jpg"
                alt="A litter of American Bully puppies with their mother"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="eyebrow">Coming soon</p>
              <h3 className="display mt-4 text-4xl">The next litter is on the way</h3>
              <p className="mt-4 text-cream/70">
                All of our current puppies have found their homes. Reach out to get on the list
                and hear about the next litter first.
              </p>
              <ContactButtons tel={tel} className="mt-8" />
            </div>
          </div>
        )}
      </section>

      {/* -------------------------------------------------- Parents */}
      <section id="parents" className="grain bg-ink text-cream">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="max-w-2xl">
            <p className="eyebrow">The bloodline</p>
            <h2 className="display mt-4 text-5xl sm:text-6xl">Meet the parents</h2>
            <p className="mt-5 text-lg text-cream/65">
              Great puppies start with great parents. These are the dogs behind every litter.
            </p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {parents.map((p) => (
              <ParentCard key={p.id} parent={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------- Whelping box */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/litter.jpg"
              alt="Newborn puppies resting with their mother"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="eyebrow !text-brown-600">From day one</p>
            <h2 className="display mt-4 text-5xl">Every pup starts here</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              Our puppies are born and raised right here with us. They&apos;re handled every day,
              grow up around family, and get the attention they need before they head to their
              new home.
            </p>
            <Link href="#contact" className="btn btn-dark mt-8">
              Ask about the next litter
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- Happy families */}
      <section id="families" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-brown-600">Happy families</p>
          <h2 className="display mt-4 text-5xl sm:text-6xl">Welcome to the family</h2>
          <p className="mt-5 text-lg text-muted">
            A few of the folks who&apos;ve taken a New Home Bully home.
          </p>
        </div>
        <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {families.map((f, i) => (
            <div key={f.src} className="mb-5 break-inside-avoid overflow-hidden rounded-3xl bg-paper">
              <Image
                src={f.src}
                alt={`A happy New Home Bully family with their new puppy (${i + 1})`}
                width={f.w}
                height={f.h}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------- Reviews */}
      <section id="reviews" className="grain relative overflow-hidden bg-brown-900 text-cream">
        <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Reviews</p>
            <h2 className="display mt-4 text-5xl sm:text-6xl">
              What owners <span className="text-gold-gradient">say</span>
            </h2>
            {reviews.length > 0 ? (
              <div className="mt-6 flex flex-col items-center gap-2">
                <Stars rating={Math.round(reviews.reduce((n, r) => n + r.rating, 0) / reviews.length)} />
                <p className="text-sm text-cream/70">
                  {(reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1)} out of 5 from{" "}
                  {reviews.length} {reviews.length === 1 ? "family" : "families"}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-lg text-cream/70">Reviews from our puppy families will show here soon.</p>
            )}
          </div>
          {reviews.length > 0 && (
            <div
              className={
                reviews.length < 3
                  ? "mx-auto mt-14 grid max-w-3xl items-start gap-6 sm:grid-cols-2 [&>*:only-child]:sm:col-span-2 [&>*:only-child]:sm:mx-auto [&>*:only-child]:sm:w-1/2"
                  : "mt-14 columns-1 gap-6 sm:columns-2 lg:columns-3"
              }
            >
              {reviews.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------------------------------- Blog */}
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow !text-brown-600">From the blog</p>
              <h2 className="display mt-4 text-5xl">Bully know-how</h2>
            </div>
            <Link href="/blog" className="btn btn-dark">
              All posts <ArrowRight width={16} height={16} />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- Contact */}
      <ContactSection settings={settings} tel={tel} />
    </>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="mb-6 break-inside-avoid overflow-hidden rounded-3xl border border-cream/10 bg-ink/40">
      {review.photo && (
        <div className="relative aspect-[4/3] bg-ink">
          <Photo
            src={review.photo}
            alt={`${review.name} with their New Home Bully puppy`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="p-6 sm:p-7">
        <Stars rating={review.rating} />
        <blockquote className="mt-4 whitespace-pre-line text-[1.05rem] leading-relaxed text-cream/90">
          &ldquo;{review.text}&rdquo;
        </blockquote>
        <figcaption className="mt-5 font-display font-bold text-gold-light">{review.name}</figcaption>
      </div>
    </figure>
  );
}

function ParentCard({ parent }: { parent: Parent }) {
  return (
    <article className="group overflow-hidden rounded-[2rem] border border-line-dark bg-ink-2">
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] md:aspect-[4/5] lg:aspect-[5/4]">
        {parent.photo ? (
          <Photo
            src={parent.photo}
            alt={parent.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-cream/40">Photo coming soon</div>
        )}
        <span className="absolute left-5 top-5 rounded-full bg-gold px-3.5 py-1 font-mono text-[0.7rem] font-medium uppercase tracking-widest text-ink">
          {parent.sex === "male" ? "Sire" : "Dam"}
        </span>
      </div>
      <div className="p-7 sm:p-8">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="display text-4xl">{parent.name}</h3>
          {parent.color && <p className="text-sm text-gold-light">{parent.color}</p>}
        </div>
        {parent.description && (
          <p className="mt-4 leading-relaxed text-cream/65">{parent.description}</p>
        )}
      </div>
    </article>
  );
}

function ContactButtons({ tel, className = "" }: { tel: string; className?: string }) {
  if (!tel) return null;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a href={`tel:${tel}`} className="btn btn-gold">
        <PhoneIcon width={16} height={16} />
        Call now
      </a>
      <a href={`sms:${tel}`} className="btn btn-ghost-dark">
        <MessageIcon width={16} height={16} />
        Send a text
      </a>
    </div>
  );
}

function ContactSection({ settings, tel }: { settings: Settings; tel: string }) {
  const card =
    "flex items-center gap-4 rounded-2xl border border-line-dark bg-ink-2 p-5 transition-colors hover:border-gold/60";
  return (
    <section id="contact" className="grain relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-0 h-[36rem] w-[36rem] rounded-full bg-brown-700/40 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-32">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="display mt-4 text-5xl sm:text-7xl">
            Ready to bring
            <br />
            <span className="text-gold-gradient">one home?</span>
          </h2>
          <p className="mt-6 max-w-md text-lg text-cream/65">
            Call, text or send a message to ask about a puppy, set up a visit or get on the list
            for the next litter.
          </p>

          <div className="mt-10 space-y-3">
            {tel && (
              <a href={`tel:${tel}`} className={card}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                  <PhoneIcon />
                </span>
                <span>
                  <span className="eyebrow block">Call or text</span>
                  <span className="mt-0.5 block font-display text-2xl font-bold">{settings.phone}</span>
                </span>
              </a>
            )}
            {settings.location && (
              <a href={mapsHref(settings.location)} target="_blank" rel="noreferrer" className={card}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                  <PinIcon />
                </span>
                <span>
                  <span className="eyebrow block">Location</span>
                  <span className="mt-0.5 block font-display text-2xl font-bold">{settings.location}</span>
                </span>
              </a>
            )}
            <a href={`mailto:${CONTACT_EMAIL}`} className={card}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                <MailIcon />
              </span>
              <span className="min-w-0">
                <span className="eyebrow block">Email</span>
                <span className="mt-0.5 block truncate font-display text-xl font-bold">{CONTACT_EMAIL}</span>
              </span>
            </a>
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
