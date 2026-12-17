import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { Gallery } from "@/components/Gallery";
import { StatusBadge } from "@/components/PuppyCard";
import { ArrowLeft, MessageIcon, PhoneIcon } from "@/components/icons";
import { getSiteData } from "@/lib/data";
import { phoneHref } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/puppies/[id]">) {
  const { id } = await params;
  const { puppies } = await getSiteData();
  const puppy = puppies.find((p) => p.id === id);
  return puppy
    ? {
        title: `${puppy.name}, ${puppy.color || "American Bully"} puppy`,
        description: puppy.description.slice(0, 160),
        openGraph: puppy.photos[0] ? { images: [puppy.photos[0]] } : undefined,
      }
    : { title: "Puppy not found" };
}

export default function PuppyPage({ params }: PageProps<"/puppies/[id]">) {
  return (
    <>
      <div className="h-[6.75rem] bg-ink" />
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-16">
        <Link href="/#puppies" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft width={16} height={16} />
          All puppies
        </Link>
        <Suspense fallback={<div className="mt-8 aspect-[4/5] max-w-xl animate-pulse rounded-[2rem] bg-paper" />}>
          <PuppyDetail params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function PuppyDetail({ params }: { params: PageProps<"/puppies/[id]">["params"] }) {
  const { id } = await params;
  const { puppies, settings } = await getSiteData();
  const puppy = puppies.find((p) => p.id === id);
  if (!puppy) notFound();

  const tel = phoneHref(settings.phone);
  const facts = [
    ["Sex", puppy.sex === "male" ? "Male" : "Female"],
    ["Color", puppy.color],
    ["Age", puppy.age],
    ["Price", puppy.price],
  ].filter(([, v]) => v);

  const smsBody = encodeURIComponent(`Hi! I'm interested in ${puppy.name}.`);

  return (
    <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr]">
      <Gallery photos={puppy.photos} name={puppy.name} />

      <div className="lg:pt-4">
        <StatusBadge status={puppy.status} />
        <h1 className="display mt-5 text-6xl sm:text-7xl">{puppy.name}</h1>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
          {facts.map(([label, value]) => (
            <div key={label} className="bg-white p-5">
              <dt className="font-mono text-[0.68rem] uppercase tracking-widest text-muted">{label}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        {puppy.description && (
          <div className="mt-8 space-y-4 text-lg leading-relaxed text-ink/80">
            {puppy.description.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="whitespace-pre-line">{para}</p>
            ))}
          </div>
        )}

        {tel && puppy.status !== "sold" && (
          <div className="mt-10 rounded-3xl bg-ink p-7 text-cream">
            <p className="font-display text-2xl font-bold">Interested in {puppy.name}?</p>
            <p className="mt-1 text-cream/65">Call or text and we&apos;ll get back to you.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`tel:${tel}`} className="btn btn-gold">
                <PhoneIcon width={16} height={16} />
                {settings.phone}
              </a>
              <a href={`sms:${tel}?&body=${smsBody}`} className="btn btn-ghost-dark">
                <MessageIcon width={16} height={16} />
                Text about {puppy.name}
              </a>
            </div>
          </div>
        )}

        {puppy.status !== "sold" && (
          <div className="mt-6">
            <ContactForm puppy={puppy.name} />
          </div>
        )}
      </div>
    </div>
  );
}
