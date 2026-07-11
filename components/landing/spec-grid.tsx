"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  FileText,
  History,
  Palette,
  QrCode,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { rise, stagger, inview } from "@/components/landing/motion-presets";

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

/** Feature grid — cards read like sheets pulled from a flat file. */
export function SpecGrid() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={stagger}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={inview}
      className="mt-10 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-3"
    >
      {specs.map((spec) => (
        <motion.div
          key={spec.name}
          variants={rise}
          className="reg-card group bg-background p-6 transition-colors hover:bg-accent/40"
        >
          <span className="grid size-9 place-items-center rounded-md bg-primary/10 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110">
            <spec.icon className="size-4.5" />
          </span>
          <h3 className="mt-3.5 font-medium">{spec.name}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {spec.detail}
          </p>
        </motion.div>
      ))}
    </motion.div>
  );
}
