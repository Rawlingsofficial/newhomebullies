import Link from "next/link";
import { StatusBadge } from "@/components/PuppyCard";
import { Card } from "@/components/admin/fields";
import { PageHead, SavedBanner, Thumb, rowClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function AdminPuppies({ searchParams }: PageProps<"/admin/puppies">) {
  await requireAdmin();
  const [{ saved }, { puppies }] = await Promise.all([searchParams, getSiteDataFresh()]);
  return (
    <div>
      <SavedBanner saved={saved} />
      <PageHead title="Puppies" subtitle={`${puppies.length} total. Every puppy stays on the site with its status badge until you delete it.`} href="/admin/puppies/new" action="Add puppy" />
      {puppies.length === 0 ? (
        <Card className="text-center text-muted">No puppies yet. Add one and it shows up on the site right away.</Card>
      ) : (
        <ul className="grid gap-3">
          {puppies.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/puppies/${p.id}`} className={rowClass}>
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
    </div>
  );
}
