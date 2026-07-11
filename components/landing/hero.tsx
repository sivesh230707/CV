"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE } from "@/components/landing/motion-presets";

/**
 * Hero thesis: a résumé being typeset on a layout desk. The sheet is real
 * paper; the AI's presence is drawn in non-photo blue — the pencil that
 * never shows up in print. A headline line is composed live, then an editor
 * mark rewrites it, so the page opens on the product's core moment.
 */

const HEADLINE = ["Set", "your", "career", "in", "good", "type."];

const sheetLines = [
  { w: "44%", strong: true },
  { w: "66%" },
  { w: "0" },
  { w: "88%" },
  { w: "80%" },
  { w: "84%" },
  { w: "0" },
  { w: "58%", strong: true },
  { w: "90%" },
  { w: "72%" },
];

const annotations = [
  { text: "rewritten · stronger verb", top: "34%" },
  { text: "grammar · 2 fixes", top: "58%" },
  { text: "keyword · “design systems”", top: "22%" },
  { text: "summary · drafted", top: "46%" },
];

/** The line composed live inside the sheet, cycling weak → strong. */
const SET_LINE = [
  { weak: "Responsible for managing the site", strong: "Led the platform rebuild" },
  { weak: "Helped with the new checkout", strong: "Shipped the new checkout" },
  { weak: "Good at working with teams", strong: "Drove cross-team delivery" },
];

function useTypewriter(text: string, enabled: boolean, speed = 34) {
  const [out, setOut] = React.useState(enabled ? "" : text);
  React.useEffect(() => {
    if (!enabled) {
      setOut(text);
      return;
    }
    setOut("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, enabled, speed]);
  return out;
}

export function LandingHero() {
  const reduce = useReducedMotion();
  const [annotation, setAnnotation] = React.useState(0);
  const [phase, setPhase] = React.useState<"typing" | "marked" | "set">(
    reduce ? "set" : "typing"
  );
  const [lineIndex, setLineIndex] = React.useState(0);

  const line = SET_LINE[lineIndex];
  const typed = useTypewriter(line.weak, !reduce && phase === "typing");

  // Cycle the AI annotation like an editor moving through the sheet.
  React.useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setAnnotation((i) => (i + 1) % annotations.length),
      2800
    );
    return () => clearInterval(id);
  }, [reduce]);

  // Drive the live-set sequence: type → mark for revision → set the strong line.
  React.useEffect(() => {
    if (reduce) return;
    const timings: Record<typeof phase, number> = {
      typing: line.weak.length * 34 + 700,
      marked: 1100,
      set: 2000,
    };
    const id = setTimeout(() => {
      setPhase((p) => {
        if (p === "typing") return "marked";
        if (p === "marked") return "set";
        setLineIndex((i) => (i + 1) % SET_LINE.length);
        return "typing";
      });
    }, timings[phase]);
    return () => clearTimeout(id);
  }, [phase, line.weak.length, reduce]);

  return (
    <section className="relative overflow-hidden">
      <div className="drafting-desk pointer-events-none absolute inset-0 opacity-60" />
      {/* soft non-photo-blue wash behind the sheet */}
      <div
        className="pointer-events-none absolute -right-40 top-0 hidden h-[36rem] w-[36rem] rounded-full opacity-40 blur-3xl lg:block"
        style={{
          background:
            "radial-gradient(circle, var(--guide) 0%, transparent 68%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pb-24 pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:pt-24">
        <div>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--guide-strong)]/40 bg-accent/60 px-3 py-1"
          >
            <span className="dot-pulse size-1.5 rounded-full bg-[var(--guide-strong)]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
              AI résumé &amp; portfolio studio
            </span>
          </motion.div>

          <h1
            className="font-display mt-5 text-5xl leading-[1.03] sm:text-6xl lg:text-7xl"
            aria-label="Set your career in good type."
          >
            {HEADLINE.map((word, i) => (
              <React.Fragment key={i}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span
                    className={`inline-block ${
                      word === "type." ? "text-primary" : ""
                    }`}
                    initial={reduce ? false : { y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.1 + i * 0.07, duration: 0.6, ease: EASE }}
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
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground"
          >
            An AI editor strengthens every line, exports a recruiter-ready PDF,
            and publishes a live portfolio behind the QR code on the page.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" className="ink-sheen" render={<Link href="/dashboard" />}>
              Open the studio
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/p/alex-carter-demo" />}
            >
              See a live portfolio
            </Button>
          </motion.div>

          <motion.ul
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground"
          >
            {["No card needed", "ATS-safe export", "Ready in minutes"].map(
              (item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="size-3 text-primary" />
                  {item}
                </li>
              )
            )}
          </motion.ul>
        </div>

        {/* The sheet on the desk — floats like paper waiting for paste-up */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-sm"
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -9, 0], rotate: [0, -0.4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="paper-sheet margin-guides relative aspect-[8.5/11] rounded-sm p-9">
              {/* masthead lines */}
              <div className="flex flex-col gap-2.5">
                <motion.div
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  style={{ width: "52%", transformOrigin: "left" }}
                  className="h-3.5 rounded-full bg-[#232a30]/85"
                />
                <motion.div
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  style={{ width: "34%", transformOrigin: "left" }}
                  className="h-2 rounded-full bg-primary/50"
                />
              </div>

              {/* the live-set line: typed, marked for revision, then set strong */}
              <div className="relative mt-6 min-h-[2.4rem]" aria-hidden>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--guide-strong)]">
                  Experience
                </span>
                <div className="relative mt-1.5 text-[13px] leading-snug text-[#232a30]">
                  <AnimatePresence mode="wait">
                    {phase !== "set" ? (
                      <motion.div
                        key={`weak-${lineIndex}`}
                        exit={reduce ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="relative inline"
                      >
                        <span>{typed}</span>
                        {phase === "typing" && <span className="set-caret" />}
                        {/* proof strike-through drawn in non-photo blue */}
                        <motion.span
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: phase === "marked" ? 1 : 0 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          style={{ transformOrigin: "left" }}
                          className="absolute left-0 top-1/2 h-[1.5px] w-full bg-[var(--destructive)]"
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`strong-${lineIndex}`}
                        initial={reduce ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="font-medium text-[#1a2129]"
                      >
                        {line.strong}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* body lines draw in */}
              <div className="mt-5 flex flex-col gap-2.5">
                {sheetLines.map((l, i) =>
                  l.w === "0" ? (
                    <div key={i} className="h-1.5" />
                  ) : (
                    <motion.div
                      key={i}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, delay: 0.7 + i * 0.06 }}
                      style={{ width: l.w, transformOrigin: "left" }}
                      className={
                        l.strong
                          ? "h-2.5 rounded-full bg-[#232a30]/75"
                          : "h-1.5 rounded-full bg-[#232a30]/25"
                      }
                    />
                  )
                )}
              </div>

              {/* AI annotation, cycling through the page */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={annotation}
                  initial={reduce ? false : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -6 }}
                  transition={{ duration: 0.4 }}
                  style={{ top: annotations[annotation].top }}
                  className="absolute right-3 flex items-center gap-1.5 rounded-sm border border-dashed border-[var(--guide-strong)] bg-white/85 px-2 py-1 shadow-sm"
                >
                  <Sparkles className="size-3 text-[var(--guide-strong)]" />
                  <span className="font-mono text-[10px] text-[var(--guide-strong)]">
                    {annotations[annotation].text}
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* QR corner, drawn last like a printed stamp */}
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.9, duration: 0.5 }}
                className="absolute bottom-7 right-7 grid size-11 grid-cols-4 gap-[2px] opacity-75"
                aria-hidden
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

            {/* floating proof tag under the sheet */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.5 }}
              className="absolute -bottom-4 -left-4 flex items-center gap-2 rounded-md border bg-background px-3 py-2 shadow-lg"
            >
              <span className="grid size-6 place-items-center rounded-sm bg-primary/12 text-primary">
                <Check className="size-3.5" />
              </span>
              <span className="text-xs">
                <span className="font-medium">Portfolio published</span>
                <span className="block font-mono text-[10px] text-muted-foreground">
                  /p/your-name
                </span>
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
