"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Logo } from "./Logo";
import { ArrowRight, CloseIcon, MenuIcon, MessageIcon, PhoneIcon } from "./icons";

const links = [
  { href: "/#puppies", label: "Available Puppies" },
  { href: "/#parents", label: "Parents" },
  { href: "/#families", label: "Families" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

type Props = { phone: string; phoneHref: string };

/** The current URL is only known at request time, so the static shell
 *  renders the header without the active-page highlight first. */
export function SiteHeader(props: Props) {
  return (
    <Suspense fallback={<HeaderView {...props} onBlog={false} />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}

function HeaderWithPath(props: Props) {
  const pathname = usePathname();
  return <HeaderView {...props} onBlog={pathname.startsWith("/blog")} />;
}

function HeaderView({ phone, phoneHref, onBlog }: Props & { onBlog: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the menu is open: lock page scroll, close on Escape,
  // and close if the screen grows to desktop size.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "border-b border-line-dark bg-ink/95 backdrop-blur"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      {/* Announcement bar: how to reach us, always in view. */}
      <div className="h-9 border-b border-line-dark bg-gold text-ink">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-center gap-x-6 px-5 text-xs font-medium sm:justify-between sm:px-8">
          <p className="truncate">Home-raised American Bully puppies · Reserve yours today</p>
          {phoneHref ? (
            <a href={`tel:${phoneHref}`} className="hidden shrink-0 items-center gap-1.5 underline-offset-2 hover:underline sm:inline-flex">
              <PhoneIcon width={13} height={13} />
              Call or text {phone}
            </a>
          ) : (
            <Link href="/#contact" className="hidden shrink-0 underline-offset-2 hover:underline sm:inline">
              Questions? Send us a message
            </Link>
          )}
        </div>
      </div>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo onClick={close} />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          {links.map((l) => {
            const active = l.href === "/blog" && onBlog;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm transition-colors hover:text-gold-light ${
                  active ? "text-gold-light" : "text-cream/75"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#contact" className="btn btn-gold hidden !py-2.5 sm:inline-flex">
            Reserve a Puppy
            <ArrowRight width={16} height={16} />
          </Link>
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-cream lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
          </button>
        </div>
      </div>
    </header>

      {/* Mobile menu: full screen under the header bar. Kept outside the
          header because its backdrop blur would trap a fixed element. */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[6.75rem] z-40 overflow-y-auto overscroll-contain bg-ink lg:hidden"
      >
        <nav className="flex min-h-full flex-col px-5 pb-8 pt-4" aria-label="Mobile">
          <ul>
            {links.map((l, i) => {
              const active = l.href === "/blog" && onBlog;
              return (
                <li key={l.href} className="border-b border-line-dark">
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between py-5 font-display text-3xl font-bold tracking-tight ${
                      active ? "text-gold" : "text-cream active:text-gold-light"
                    }`}
                  >
                    <span>
                      <span className="mr-3 align-middle font-mono text-xs font-normal text-gold/70">
                        0{i + 1}
                      </span>
                      {l.label}
                    </span>
                    <ArrowRight width={20} height={20} className="text-cream/30" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto space-y-3 pt-10">
            {phoneHref ? (
              <>
                <a href={`tel:${phoneHref}`} className="btn btn-gold w-full !py-4">
                  <PhoneIcon width={18} height={18} />
                  Call {phone}
                </a>
                <a href={`sms:${phoneHref}`} className="btn btn-ghost-dark w-full !py-4">
                  <MessageIcon width={18} height={18} />
                  Send a text
                </a>
              </>
            ) : (
              <Link href="/#contact" onClick={close} className="btn btn-gold w-full !py-4">
                Buy or reserve a puppy
              </Link>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
