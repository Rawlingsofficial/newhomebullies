"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const adminSections = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/puppies", label: "Puppies" },
  { href: "/admin/parents", label: "Parents" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/contact", label: "Contact info" },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {adminSections.map((s) => {
        const active =
          s.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(s.href) ?? false;
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-3.5 text-sm font-medium transition-colors ${
              active ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {s.label}
          </Link>
        );
      })}
    </>
  );
}

export function AdminNavActive() {
  return <NavLinks pathname={usePathname()} />;
}

/** Shown while the current path is resolving: same links, none highlighted. */
export function AdminNavFallback() {
  return <NavLinks pathname={null} />;
}
