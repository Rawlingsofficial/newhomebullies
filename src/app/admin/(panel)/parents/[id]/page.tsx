import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton, ParentForm } from "@/components/admin/forms";
import { ArrowLeft } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function EditParent({ params }: PageProps<"/admin/parents/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const parent = isNew ? undefined : (await getSiteDataFresh()).parents.find((p) => p.id === id);
  if (!isNew && !parent) notFound();

  return (
    <div>
      <Link href="/admin/parents" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft width={16} height={16} /> Parents
      </Link>
      <div className="mb-8 mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold tracking-tight">{parent ? parent.name : "New parent"}</h1>
        {parent && <DeleteButton id={parent.id} kind="parent" name={parent.name} />}
      </div>
      <ParentForm parent={parent} />
    </div>
  );
}
