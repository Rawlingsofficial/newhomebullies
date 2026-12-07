import Link from "next/link";
import { Logo } from "./Logo";
import { mapsHref, phoneHref } from "@/lib/format";
import type { Settings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: Settings }) {
  const tel = phoneHref(settings.phone);
  return (
    <footer className="border-t border-line-dark bg-ink text-cream/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed">
            American Bully puppies raised in our home, ready for yours.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow">Explore</p>
          <ul className="space-y-2">
            <li><Link className="hover:text-gold-light" href="/#puppies">Available puppies</Link></li>
            <li><Link className="hover:text-gold-light" href="/#parents">Meet the parents</Link></li>
            <li><Link className="hover:text-gold-light" href="/#families">Happy families</Link></li>
            <li><Link className="hover:text-gold-light" href="/#reviews">Reviews</Link></li>
            <li><Link className="hover:text-gold-light" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-gold-light" href="/#contact">Contact us</Link></li>
          </ul>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow">Get in touch</p>
          <ul className="space-y-2">
            {tel && (
              <li><a className="hover:text-gold-light" href={`tel:${tel}`}>{settings.phone}</a></li>
            )}
            {settings.location && (
              <li>
                <a className="hover:text-gold-light" href={mapsHref(settings.location)} target="_blank" rel="noreferrer">
                  {settings.location}
                </a>
              </li>
            )}
            {!tel && !settings.location && <li>Contact details coming soon.</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-line-dark">
        <div className="mx-auto max-w-7xl px-5 py-6 text-xs sm:px-8">
          <p>© New Home Bully. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
