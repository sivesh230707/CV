import Link from "next/link";
import type { Metadata } from "next";
import { LandingHero } from "@/components/landing/hero";
import { SpecGrid } from "@/components/landing/spec-grid";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "CVForge — AI résumé & portfolio studio",
};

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
          <SpecGrid />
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
