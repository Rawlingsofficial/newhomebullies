import Link from "next/link";

/** The mark: a house (the "home") with a heavy B knocked out of it. */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className={className}>
      <path
        d="M24 5 43 20V43H5V20Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        fill="var(--color-ink)"
        fillRule="evenodd"
        d="M16 22H25.5C29 22 31 24 31 26.6C31 28.3 30.1 29.6 28.7 30.2C30.7 30.8 32 32.4 32 34.6C32 37.5 29.8 39.5 26.3 39.5H16ZM20.5 25.5H25C26.2 25.5 26.8 26.1 26.8 27.1C26.8 28.1 26.2 28.7 25 28.7H20.5ZM20.5 31.9H25.6C27 31.9 27.7 32.6 27.7 33.8C27.7 35 27 35.8 25.6 35.8H20.5Z"
      />
    </svg>
  );
}

export function Logo({ href = "/", onClick }: { href?: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="group flex items-center gap-3" aria-label="New Home Bully, home">
      <LogoMark className="text-gold transition-colors group-hover:text-gold-light" />
      <span className="wordmark text-[0.95rem] text-cream sm:text-[1.05rem]">
        New Home <span className="text-gold">Bully</span>
      </span>
    </Link>
  );
}
