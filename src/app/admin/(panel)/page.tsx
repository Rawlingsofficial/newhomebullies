import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Stars } from "@/components/Stars";
import { StatusBadge } from "@/components/PuppyCard";
import { SettingsForm } from "@/components/admin/forms";
import { Card } from "@/components/admin/fields";
import { PlusIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";
import { store } from "@/lib/db";
import { CONTACT_EMAIL, emailConfigured, intentLabel } from "@/lib/email";
import { deleteMessage } from "../actions";

const savedMessages: Record<string, string> = {
  puppy: "Puppy saved. The website is updated.",
  parent: "Parent saved. The website is updated.",
  review: "Review saved. The website is updated.",
  deleted: "Deleted.",
};

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const [{ puppies, parents, reviews, settings }, messages] = await Promise.all([
    getSiteDataFresh(),
    store.listMessages().catch(() => []),
  ]);
  const message = typeof saved === "string" ? savedMessages[saved] : undefined;

  return (
    <div className="space-y-12">
      {message && (
        <p className="rounded-2xl border border-gold/40 bg-gold/15 px-5 py-3 text-sm text-brown-800">{message}</p>
      )}

      {/* Puppies */}
      <section>
        <SectionHead title="Puppies" subtitle={`${puppies.length} total`} href="/admin/puppies/new" action="Add puppy" />
        {puppies.length === 0 ? (
          <Card className="text-center text-muted">
            No puppies yet. Add one and it shows up on the site right away.
          </Card>
        ) : (
          <ul className="grid gap-3">
            {puppies.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/puppies/${p.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-cream p-3 pr-5 transition-colors hover:border-gold"
                >
                  <Thumb src={p.photos[0]} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold">{p.name}</p>
                    <p className="truncate text-sm text-muted">
                      {[p.sex === "male" ? "Male" : "Female", p.color, p.age, p.price].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Parents */}
      <section>
        <SectionHead title="Parents" subtitle="Shown in “Meet the parents”" href="/admin/parents/new" action="Add parent" />
        <ul className="grid gap-3 sm:grid-cols-2">
          {parents.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/parents/${p.id}`}
                className="flex items-center gap-4 rounded-2xl border border-line bg-cream p-3 pr-5 transition-colors hover:border-gold"
              >
                <Thumb src={p.photo} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-bold">{p.name}</p>
                  <p className="truncate text-sm text-muted">
                    {p.sex === "male" ? "Male · Sire" : "Female · Dam"}
                    {p.color && ` · ${p.color}`}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Reviews */}
      <section id="reviews">
        <SectionHead title="Reviews" subtitle="Shown in “Reviews” on the site" href="/admin/reviews/new" action="Add review" />
        {reviews.length === 0 ? (
          <Card className="text-center text-muted">
            No reviews yet. Add a customer&apos;s photo, name, stars and what they said.
          </Card>
        ) : (
          <ul className="grid gap-3">
            {reviews.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/admin/reviews/${r.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-cream p-3 pr-5 transition-colors hover:border-gold"
                >
                  <Thumb src={r.photo} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold">{r.name}</p>
                    <p className="truncate text-sm text-muted">{r.text}</p>
                  </div>
                  <Stars rating={r.rating} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Messages */}
      <section id="messages">
        <SectionHead
          title="Messages"
          subtitle={
            emailConfigured
              ? `From the contact form. Also emailed to ${CONTACT_EMAIL}.`
              : `From the contact form. Email to ${CONTACT_EMAIL} turns on once RESEND_API_KEY is set.`
          }
        />
        {messages.length === 0 ? (
          <Card className="text-center text-muted">No messages yet.</Card>
        ) : (
          <ul className="grid gap-3">
            {messages.map((m) => (
              <li key={m.id} className="rounded-2xl border border-line bg-cream p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest ${
                          m.intent === "buy" ? "bg-gold text-ink" : "bg-brown-700 text-cream"
                        }`}
                      >
                        {intentLabel[m.intent]}
                      </span>
                      {m.puppy && <span className="text-sm font-medium">Puppy: {m.puppy}</span>}
                    </p>
                    <p className="mt-2 font-display text-lg font-bold">{m.name}</p>
                    <p className="text-sm text-muted">
                      <a className="underline hover:text-ink" href={`mailto:${m.email}`}>{m.email}</a>
                      {m.phone && (
                        <>
                          {" · "}
                          <a className="underline hover:text-ink" href={`tel:${m.phone}`}>{m.phone}</a>
                        </>
                      )}
                      {" · "}
                      {new Date(m.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="text-sm text-muted hover:text-red-700">Delete</button>
                  </form>
                </div>
                {m.delivery && <p className="mt-2 text-sm"><span className="text-muted">Delivery to:</span> {m.delivery}</p>}
                {m.message && <p className="mt-3 whitespace-pre-line text-ink/85">{m.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Contact */}
      <section>
        <SectionHead title="Contact info" subtitle="Phone and location on the website" />
        <Card>
          <SettingsForm settings={settings} />
        </Card>
      </section>
    </div>
  );
}

function SectionHead({
  title,
  subtitle,
  href,
  action,
}: {
  title: string;
  subtitle: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight">{title}</h2>
        <p className="mt-0.5 text-sm text-muted">{subtitle}</p>
      </div>
      {href && (
        <Link href={href} className="btn btn-gold !py-2.5">
          <PlusIcon width={16} height={16} />
          {action}
        </Link>
      )}
    </div>
  );
}

function Thumb({ src }: { src?: string }) {
  return (
    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-paper">
      {src && <Photo src={src} alt="" fill sizes="64px" className="object-cover" />}
    </div>
  );
}
