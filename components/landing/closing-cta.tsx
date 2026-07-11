"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE } from "@/components/landing/motion-presets";

/**
 * Closing statement on an ink band. A large sheet outline draws itself behind
 * the headline — the clean page you're invited to fill.
 */
export function ClosingCta() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#141d24] text-[#eef2f4]">
      {/* baseline grid + drawn sheet outline */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(124,196,219,0.6) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
        aria-hidden
      />
      <svg
        className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[80%] -translate-x-1/2 -translate-y-1/2 opacity-30"
        viewBox="0 0 340 440"
        fill="none"
        aria-hidden
      >
        <motion.rect
          x="8"
          y="8"
          width="324"
          height="424"
          rx="6"
          stroke="var(--guide-strong)"
          strokeWidth="1"
          strokeDasharray="4 5"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>

      <div className="relative mx-auto max-w-4xl px-4 py-28 text-center">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--guide-strong)]"
        >
          Start free · no card
        </motion.p>
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
          className="font-display mt-4 text-5xl leading-[1.05] sm:text-6xl"
        >
          Your next role starts
          <br />
          on a clean sheet.
        </motion.h2>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.18 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Button size="lg" className="ink-sheen" render={<Link href="/dashboard" />}>
            Open the studio
            <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/25 bg-transparent text-[#eef2f4] hover:bg-white/10 hover:text-white"
            render={<Link href="/p/alex-carter-demo" />}
          >
            See a live portfolio
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
