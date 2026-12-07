import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";
import { store } from "@/lib/db";

export default async function AdminOverview() {
  await requireAdmin();
  const [{ puppies, parents, reviews, settings }, messages] = await Promise.all([
    getSiteDataFresh(),
    store.listMessages().catch(() => []),
  ]);
  const available = puppies.filter((p) => p.status === "available").length;
  const avg = reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : null;

  const tiles = [
    {
      href: "/admin/puppies",
      title: "Puppies",
      big: String(puppies.length),
      note: puppies.length ? `${available} available` : "None listed yet",
    },
    { href: "/admin/parents", title: "Parents", big: String(parents.length), note: "Sire and dam photos" },
    {
      href: "/admin/reviews",
      title: "Reviews",
      big: String(reviews.length),
      note: avg ? `${avg} average stars` : "None yet",
    },
    {
      href: "/admin/messages",
      title: "Messages",
      big: String(messages.length),
      note: messages[0] ? `Latest from ${messages[0].name}` : "No messages yet",
    },
    {
      href: "/admin/contact",
      title: "Contact info",
      big: settings.phone ? "Set" : "Not set",
      note: settings.phone || "Add your phone and location",
    },
  ];

  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted">Pick a section to update the website.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="group flex h-full flex-col rounded-3xl border border-line bg-cream p-6 transition-colors hover:border-gold"
            >
              <span className="flex items-center justify-between text-sm font-medium text-muted">
                {t.title}
                <ArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-3 font-display text-4xl font-bold tracking-tight">{t.big}</span>
              <span className="mt-1 truncate text-sm text-muted">{t.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
