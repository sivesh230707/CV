"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE } from "@/components/landing/motion-presets";

/**
 * The QR story: your résumé's code opens a live, animated portfolio. A mock
 * browser parallaxes as the section scrolls, and the QR "prints" into view.
 */
export function PortfolioShowcase() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);

  return (
    <section id="portfolio" className="relative overflow-hidden border-t">
      <div className="drafting-desk pointer-events-none absolute inset-0 opacity-40" />
      <div
        ref={ref}
        className="relative mx-auto grid max-w-6xl gap-14 px-4 py-24 lg:grid-cols-[1fr_1fr] lg:items-center"
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
            Scan to open
          </p>
          <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
            One code, a living portfolio.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            The QR printed on your PDF opens an animated web portfolio that
            updates the moment you edit — no reprints, no dead links. Recruiters
            scan the page and land on the real thing.
          </p>

          <div className="mt-8 flex items-center gap-5">
            {/* the QR that prints in */}
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
              className="paper-sheet relative grid size-24 grid-cols-6 gap-[3px] rounded-md p-3"
              aria-hidden
            >
              {Array.from({ length: 36 }).map((_, i) => {
                const on = (i * 7 + (i % 5) * 3) % 3 !== 0;
                return (
                  <motion.span
                    key={i}
                    initial={reduce ? false : { opacity: 0 }}
                    whileInView={{ opacity: on ? 1 : 0.06 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.012, duration: 0.2 }}
                    className="rounded-[1px] bg-[#1a2129]"
                  />
                );
              })}
              {/* sweeping scan line */}
              {!reduce && (
                <motion.span
                  initial={{ top: "8%" }}
                  animate={{ top: ["8%", "88%", "8%"] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-2 h-[2px] rounded bg-[var(--guide-strong)]/80 shadow-[0_0_8px_var(--guide-strong)]"
                />
              )}
            </motion.div>

            <div>
              <Button render={<Link href="/p/alex-carter-demo" />}>
                <ScanLine className="size-4" />
                Open the demo portfolio
              </Button>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                cvforge.app/p/alex-carter
              </p>
            </div>
          </div>
        </div>

        {/* parallax browser mock */}
        <motion.div style={{ y }} className="relative mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-xl border bg-card shadow-2xl">
            <div className="flex items-center gap-1.5 border-b bg-muted/50 px-3 py-2.5">
              <span className="size-2.5 rounded-full bg-[var(--destructive)]/60" />
              <span className="size-2.5 rounded-full bg-primary/40" />
              <span className="size-2.5 rounded-full bg-[var(--guide-strong)]/50" />
              <span className="ml-3 rounded-sm bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                /p/alex-carter
              </span>
            </div>
            <div className="space-y-4 p-7">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="font-display text-3xl">Alex Carter</div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                  Product engineer
                </div>
                <div className="mt-3 h-px w-2/3 origin-left bg-[var(--guide-strong)]" />
              </motion.div>

              {[0, 1, 2].map((row) => (
                <motion.div
                  key={row}
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.25 + row * 0.12 }}
                  className="flex gap-3"
                >
                  <span className="dot-pulse mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--guide-strong)]" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2 w-1/2 rounded-full bg-foreground/70" />
                    <div className="h-1.5 w-full rounded-full bg-muted-foreground/25" />
                    <div className="h-1.5 w-4/5 rounded-full bg-muted-foreground/25" />
                  </div>
                </motion.div>
              ))}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {["TypeScript", "React", "Design systems"].map((t, idx) => (
                  <motion.span
                    key={t}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: 0.6 + idx * 0.08 }}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] text-muted-foreground"
                  >
                    {t}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>

          {/* floating "live" tag */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="absolute -right-3 -top-3 flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 shadow-lg"
          >
            <span className="dot-pulse size-1.5 rounded-full bg-primary" />
            <span className="font-mono text-[10px] uppercase tracking-wide">
              Live
            </span>
            <ArrowUpRight className="size-3 text-muted-foreground" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
