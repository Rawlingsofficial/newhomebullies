import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PlusIcon } from "@/components/icons";

const savedMessages: Record<string, string> = {
  puppy: "Puppy saved. The website is updated.",
  parent: "Parent saved. The website is updated.",
  review: "Review saved. The website is updated.",
  deleted: "Deleted.",
};

/** Confirmation banner after a save or delete (?saved=...). */
export function SavedBanner({ saved }: { saved?: string | string[] }) {
  const message = typeof saved === "string" ? savedMessages[saved] : undefined;
  if (!message) return null;
  return (
    <p className="mb-6 rounded-2xl border border-gold/40 bg-gold/15 px-5 py-3 text-sm text-brown-800">{message}</p>
  );
}

export function PageHead({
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
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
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

export function Thumb({ src }: { src?: string }) {
  return (
    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-paper">
      {src && <Photo src={src} alt="" fill sizes="64px" className="object-cover" />}
    </div>
  );
}

export const rowClass =
  "flex items-center gap-4 rounded-2xl border border-line bg-cream p-3 pr-5 transition-colors hover:border-gold";
