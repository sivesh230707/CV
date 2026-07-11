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

/** Feature grid, revealed on scroll like entries in a type specimen table. */
export function SpecGrid() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-10 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {specs.map((spec, i) => (
        <motion.div
          key={spec.name}
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
          className="group bg-background p-6 transition-colors hover:bg-accent/40"
        >
          <spec.icon className="size-5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
          <h3 className="mt-3 font-medium">{spec.name}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {spec.detail}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
