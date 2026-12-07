import Link from "next/link";
import { Card } from "@/components/admin/fields";
import { PageHead, SavedBanner, Thumb, rowClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function AdminParents({ searchParams }: PageProps<"/admin/parents">) {
  await requireAdmin();
  const [{ saved }, { parents }] = await Promise.all([searchParams, getSiteDataFresh()]);
  return (
    <div>
      <SavedBanner saved={saved} />
      <PageHead title="Parents" subtitle="Shown in “Meet the parents” on the site." href="/admin/parents/new" action="Add parent" />
      {parents.length === 0 ? (
        <Card className="text-center text-muted">No parents yet.</Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {parents.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/parents/${p.id}`} className={rowClass}>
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
      )}
    </div>
  );
}
