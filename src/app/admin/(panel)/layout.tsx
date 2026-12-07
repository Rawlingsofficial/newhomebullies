import Link from "next/link";
import { Suspense } from "react";
import { logout } from "../actions";
import { Logo } from "@/components/Logo";
import { AdminNavActive, AdminNavFallback } from "@/components/admin/AdminNav";
import { canWrite, hasDatabase } from "@/lib/db";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line-dark bg-ink">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Logo href="/admin" />
            <span className="hidden rounded-full border border-line-dark px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-cream/60 sm:inline">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/" target="_blank" className="btn !px-3 !py-2 text-sm text-cream/70 hover:text-gold-light">
              View site
            </Link>
            <form action={logout}>
              <button type="submit" className="btn !px-3 !py-2 text-sm text-cream/70 hover:text-gold-light">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <nav aria-label="Admin sections" className="sticky top-16 z-30 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl overflow-x-auto px-2 [scrollbar-width:none] sm:px-5">
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNavActive />
          </Suspense>
        </div>
      </nav>

      {!hasDatabase && (
        <div className={canWrite ? "bg-gold/20 text-brown-800" : "bg-red-100 text-red-900"}>
          <p className="mx-auto max-w-5xl px-5 py-2.5 text-sm sm:px-8">
            {canWrite
              ? "Local mode: changes are saved to .data/ on this computer. Connect Neon (DATABASE_URL) before going live."
              : "No database connected. Add DATABASE_URL in Netlify to save changes."}
          </p>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
