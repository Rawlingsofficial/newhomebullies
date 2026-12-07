import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton, ReviewForm } from "@/components/admin/forms";
import { ArrowLeft } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function EditReview({ params }: PageProps<"/admin/reviews/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const review = isNew ? undefined : (await getSiteDataFresh()).reviews.find((r) => r.id === id);
  if (!isNew && !review) notFound();

  return (
    <div>
      <Link href="/admin/reviews" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft width={16} height={16} /> Reviews
      </Link>
      <div className="mb-8 mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold tracking-tight">{review ? review.name : "New review"}</h1>
        {review && <DeleteButton id={review.id} kind="review" name={`${review.name}'s review`} />}
      </div>
      <ReviewForm review={review} />
    </div>
  );
}
