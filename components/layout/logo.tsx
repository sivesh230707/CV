import Link from "next/link";

/** Wordmark: Caslon ampersand-style mark + Plex Mono label, like a foundry stamp. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-baseline gap-2">
      <span className="font-display text-2xl leading-none text-primary transition-transform group-hover:-rotate-6">
        ¶
      </span>
      <span className="font-mono text-sm font-medium tracking-[0.18em] uppercase">
        Get hired
      </span>
    </Link>
  );
}
