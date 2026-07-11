"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { FileText, PenLine, Printer, QrCode } from "lucide-react";
import { EASE } from "@/components/landing/motion-presets";

/**
 * A real sequence — so it earns numbered markers. A guide line draws across
 * the steps as they enter view, like a paste-up rule connecting the galley.
 */

const steps = [
  {
    icon: FileText,
    title: "Draft the sheet",
    body: "Start blank or import an existing résumé. Sections adapt as you type.",
  },
  {
    icon: PenLine,
    title: "Strengthen with AI",
    body: "Rewrite bullets, fix grammar, and match keywords to the job you want.",
  },
  {
    icon: Printer,
    title: "Export the PDF",
    body: "A clean, single-column file that reads perfectly through any ATS.",
  },
  {
    icon: QrCode,
    title: "Publish the portfolio",
    body: "Every résumé ships with a live web page behind its own QR code.",
  },
];

export function ProcessGalley() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how" className="border-t bg-card/30">
      <div ref={ref} className="mx-auto max-w-6xl px-4 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
          The run
        </p>
        <h2 className="font-display mt-3 max-w-xl text-4xl leading-tight sm:text-5xl">
          From blank page to hired, in four passes.
        </h2>

        <div className="relative mt-16">
          {/* the connecting rule that draws across the row */}
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
            style={{ transformOrigin: "left" }}
            className="absolute left-0 top-[26px] hidden h-px w-full bg-[var(--guide-strong)]/45 lg:block"
            aria-hidden
          />

          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                initial={reduce ? false : { opacity: 0, y: 22 }}
                animate={inView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.55, ease: EASE, delay: 0.25 + i * 0.14 }}
                className="relative"
              >
                <div className="flex items-center gap-3 lg:block">
                  <span className="relative z-10 grid size-13 place-items-center rounded-full border bg-background text-primary shadow-sm lg:size-[52px]">
                    <step.icon className="size-5" />
                  </span>
                  <span className="mt-4 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    Pass {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-xl">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
