import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton, PuppyForm } from "@/components/admin/forms";
import { ArrowLeft } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function EditPuppy({ params }: PageProps<"/admin/puppies/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const puppy = isNew ? undefined : (await getSiteDataFresh()).puppies.find((p) => p.id === id);
  if (!isNew && !puppy) notFound();

  return (
    <div>
      <Link href="/admin/puppies" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft width={16} height={16} /> Puppies
      </Link>
      <div className="mb-8 mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold tracking-tight">{puppy ? puppy.name : "New puppy"}</h1>
        {puppy && <DeleteButton id={puppy.id} kind="puppy" name={puppy.name} />}
      </div>
      <PuppyForm puppy={puppy} />
    </div>
  );
}
