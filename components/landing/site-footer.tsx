import Link from "next/link";
import { Mail } from "lucide-react";
import { Logo } from "@/components/layout/logo";

const CONTACTS = [
  { label: "General", email: "hello@gethired.site" },
  { label: "Support", email: "support@gethired.site" },
];

/** Site footer, set like a publication's colophon: imprint, contacts, credits. */
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Write, strengthen, and publish your résumé — set in good type.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Contact
            </p>
            <ul className="mt-3 space-y-2">
              {CONTACTS.map((c) => (
                <li key={c.email}>
                  <Link
                    href={`mailto:${c.email}`}
                    className="group inline-flex items-center gap-2 text-sm"
                  >
                    <Mail className="size-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="text-foreground underline decoration-transparent underline-offset-4 transition-colors group-hover:text-primary group-hover:decoration-[var(--guide-strong)]">
                      {c.email}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t pt-6">
          <p className="font-mono text-xs text-muted-foreground">
            Set in Libre Caslon &amp; IBM Plex · {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
