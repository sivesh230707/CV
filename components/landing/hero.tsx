"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Hero thesis: a résumé being typeset on a layout desk. The sheet is real
 * paper; the AI's presence is drawn in non-photo blue — the pencil that
 * never shows up in print. The annotation cycles like an editor working
 * through the page.
 */

const sheetLines = [
  { w: "42%", strong: true },
  { w: "68%" },
  { w: "0" }, // spacer
  { w: "88%" },
  { w: "80%" },
  { w: "84%" },
  { w: "0" },
  { w: "56%", strong: true },
  { w: "90%" },
  { w: "74%" },
];

const annotations = [
  { text: "rewritten · stronger verb", top: "38%" },
  { text: "grammar · 2 fixes", top: "62%" },
  { text: "keyword · added “design systems”", top: "24%" },
  { text: "summary · drafted", top: "50%" },
];

const HEADLINE = ["Set", "your", "career", "in", "good", "type."];

export function LandingHero() {
  const reduce = useReducedMotion();
  const [annotation, setAnnotation] = React.useState(0);

  // Cycle the AI annotation like an editor moving through the sheet.
  React.useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setAnnotation((i) => (i + 1) % annotations.length),
      2800
    );
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <section className="relative overflow-hidden">
      <div className="drafting-desk pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pb-24 pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-28">
        <div>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-xs uppercase tracking-[0.22em] text-primary"
          >
            AI résumé &amp; portfolio studio
          </motion.p>
          <h1
            className="font-display mt-4 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl"
            aria-label="Set your career in good type."
          >
            {HEADLINE.map((word, i) => (
              <React.Fragment key={i}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span
                    className="inline-block"
                    initial={reduce ? false : { y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{
                      delay: 0.1 + i * 0.07,
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
                {i === 2 ? <br /> : " "}
              </React.Fragment>
            ))}
          </h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-6 max-w-md text-lg text-muted-foreground"
          >
            Write with an AI editor that strengthens every line, export a
            recruiter-ready PDF, and publish an animated portfolio reachable
            from the QR code on the page.
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" render={<Link href="/dashboard" />}>
              Open the studio
              <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/p/alex-carter-demo" />}
            >
              See a live portfolio
            </Button>
          </motion.div>
        </div>

        {/* The sheet on the desk — floats like paper waiting for paste-up */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-sm"
          aria-hidden
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, -0.4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="paper-sheet margin-guides relative aspect-[8.5/11] rounded-sm p-10">
              <div className="flex h-full flex-col gap-3">
                {sheetLines.map((line, i) =>
                  line.w === "0" ? (
                    <div key={i} className="h-2" />
                  ) : (
                    <motion.div
                      key={i}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, delay: 0.5 + i * 0.07 }}
                      style={{ width: line.w, transformOrigin: "left" }}
                      className={
                        line.strong
                          ? "h-3 rounded-full bg-[#232a30]/80"
                          : "h-2 rounded-full bg-[#232a30]/25"
                      }
                    />
                  )
                )}
              </div>

              {/* AI annotation in non-photo blue, cycling through the page */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={annotation}
                  initial={reduce ? false : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -6 }}
                  transition={{ duration: 0.4, delay: reduce ? 0 : 0.2 }}
                  style={{ top: annotations[annotation].top }}
                  className="absolute right-4 flex items-center gap-1.5 rounded-sm border border-dashed border-[var(--guide-strong)] bg-white/80 px-2 py-1 shadow-sm"
                >
                  <Sparkles className="size-3 text-[var(--guide-strong)]" />
                  <span className="font-mono text-[10px] text-[var(--guide-strong)]">
                    {annotations[annotation].text}
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* QR placeholder corner */}
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.1, duration: 0.5 }}
                className="absolute bottom-8 right-8 grid size-12 grid-cols-4 gap-[2px] opacity-70"
              >
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={
                      [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15].includes(i) &&
                      i % 3 !== 1
                        ? "bg-[#232a30]"
                        : "bg-transparent"
                    }
                  />
                ))}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
