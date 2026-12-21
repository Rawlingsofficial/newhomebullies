import Link from "next/link";
import { ArrowRight } from "./icons";
import { Photo } from "./Photo";
import { statusLabel } from "@/lib/format";
import type { Puppy } from "@/lib/types";

export function StatusBadge({ status }: { status: Puppy["status"] }) {
  const style =
    status === "available"
      ? "bg-green-600 text-white"
      : status === "reserved"
        ? "bg-yellow-400 text-ink"
        : "bg-red-600 text-white";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-widest shadow-sm ${style}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabel[status]}
    </span>
  );
}

export function PuppyCard({ puppy }: { puppy: Puppy }) {
  const cover = puppy.photos[0];
  const details = [puppy.sex === "male" ? "Male" : "Female", puppy.color, puppy.age]
    .filter(Boolean)
    .join(" · ");
  return (
    <Link
      href={`/puppies/${puppy.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-shadow hover:shadow-[0_20px_50px_-20px_rgba(59,38,22,0.45)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
        {cover ? (
          <Photo
            src={cover}
            alt={puppy.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">Photo coming soon</div>
        )}
        <div className="absolute left-4 top-4">
          <StatusBadge status={puppy.status} />
        </div>
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 p-6">
        <div className="min-w-0">
          <h3 className="truncate font-display text-2xl font-bold tracking-tight">{puppy.name}</h3>
          <p className="mt-1 truncate text-sm text-muted">{details}</p>
        </div>
        {puppy.price && (
          <p className="shrink-0 font-display text-xl font-bold text-brown-600">{puppy.price}</p>
        )}
      </div>
      <div className="px-6 pb-6">
        <span className="btn btn-dark w-full">
          {puppy.status === "available" ? "View & Reserve" : "View Details"}
          <ArrowRight width={16} height={16} />
        </span>
      </div>
    </Link>
  );
}
