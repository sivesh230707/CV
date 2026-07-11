import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/hero";
import { MeasureStrip } from "@/components/landing/measure-strip";
import { ProofDemo } from "@/components/landing/proof-demo";
import { ProcessGalley } from "@/components/landing/process-galley";
import { SpecGrid } from "@/components/landing/spec-grid";
import { PortfolioShowcase } from "@/components/landing/portfolio-showcase";
import { ClosingCta } from "@/components/landing/closing-cta";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = {
  title: "Get hired — AI résumé & portfolio studio",
  description:
    "Write a recruiter-ready résumé with an AI editor, export a typeset PDF, and publish a live portfolio behind its own QR code.",
};

export default function LandingPage() {
  return (
    <main className="flex-1">
      <LandingHeader />
      <LandingHero />
      <MeasureStrip />
      <ProcessGalley />
      <ProofDemo />

      {/* Spec sheet — set like a type specimen's character table */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Specification
          </p>
          <h2 className="font-display mt-3 text-4xl sm:text-5xl">
            Everything between draft and hired.
          </h2>
          <SpecGrid />
        </div>
      </section>

      <PortfolioShowcase />
      <ClosingCta />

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
