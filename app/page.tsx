import Link from "next/link";
import type { Metadata } from "next";
import {
  FileText,
  QrCode,
  Sparkles,
  Palette,
  ScanSearch,
  History,
} from "lucide-react";
import { LandingHero } from "@/components/landing/hero";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "CVForge — AI résumé & portfolio studio",
};

const specs = [
  {
    icon: Sparkles,
    name: "AI editor",
    detail:
      "Summaries, rewrites, grammar fixes, and achievement bullets — grounded in your real experience, never invented.",
  },
  {
    icon: ScanSearch,
    name: "ATS keywords",
    detail:
      "Paste a job description and see which keywords your résumé covers and which it's missing.",
  },
  {
    icon: FileText,
    name: "Typeset PDF",
    detail:
      "A clean, single-column export that survives every applicant tracking system.",
  },
  {
    icon: QrCode,
    name: "QR portfolio",
    detail:
      "Every résumé ships with a QR code linking to your live animated portfolio page.",
  },
  {
    icon: Palette,
    name: "Dark & light",
    detail: "The studio and your portfolio both adapt to the reader's theme.",
  },
  {
    icon: History,
    name: "Live updates",
    detail:
      "Edit the résumé and the published portfolio updates with it — one source of truth.",
  },
];

export default function LandingPage() {
  return (
    <main className="flex-1">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" render={<Link href="/dashboard" />}>
            Sign in
          </Button>
        </div>
      </header>

      <LandingHero />

      {/* Spec sheet — set like a type specimen's character table */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Specification
          </p>
          <h2 className="font-display mt-3 text-3xl sm:text-4xl">
            Everything between draft and hired.
          </h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {specs.map((spec) => (
              <div key={spec.name} className="bg-background p-6">
                <spec.icon className="size-5 text-primary" />
                <h3 className="mt-3 font-medium">{spec.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {spec.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8">
          <Logo />
          <p className="font-mono text-xs text-muted-foreground">
            Set in Libre Caslon &amp; IBM Plex · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </main>
  );
}
