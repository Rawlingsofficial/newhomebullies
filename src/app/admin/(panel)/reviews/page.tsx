import Link from "next/link";
import { Stars } from "@/components/Stars";
import { Card } from "@/components/admin/fields";
import { PageHead, SavedBanner, Thumb, rowClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function AdminReviews({ searchParams }: PageProps<"/admin/reviews">) {
  await requireAdmin();
  const [{ saved }, { reviews }] = await Promise.all([searchParams, getSiteDataFresh()]);
  return (
    <div>
      <SavedBanner saved={saved} />
      <PageHead title="Reviews" subtitle="Shown in “What owners say” on the site." href="/admin/reviews/new" action="Add review" />
      {reviews.length === 0 ? (
        <Card className="text-center text-muted">
          No reviews yet. Add a customer&apos;s photo, name, stars and what they said.
        </Card>
      ) : (
        <ul className="grid gap-3">
          {reviews.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/reviews/${r.id}`} className={rowClass}>
                <Thumb src={r.photo} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-bold">{r.name}</p>
                  <p className="truncate text-sm text-muted">{r.text}</p>
                </div>
                <Stars rating={r.rating} className="hidden shrink-0 sm:flex" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
