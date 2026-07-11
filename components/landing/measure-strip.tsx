"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/**
 * A typesetter's measure: capability metrics ruled like marks along a ruler.
 * These describe what the tool gives you, not usage counts — honest by design.
 */

const stats = [
  { value: 6, suffix: "", label: "AI writing tools" },
  { value: 100, suffix: "%", label: "ATS-safe layout" },
  { value: 2, suffix: "", label: "formats · PDF & web" },
  { value: 1, suffix: "", label: "QR to your portfolio" },
];

function useCountUp(target: number, active: boolean, duration = 1300) {
  const [n, setN] = React.useState(active ? 0 : target);
  React.useEffect(() => {
    if (!active) {
      setN(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return n;
}

function Stat({
  value,
  suffix,
  label,
  play,
}: {
  value: number;
  suffix: string;
  label: string;
  play: boolean;
}) {
  const n = useCountUp(value, play);
  return (
    <div className="flex flex-col items-center px-4 text-center">
      <span className="font-display text-4xl text-foreground sm:text-5xl">
        {n}
        {suffix}
      </span>
      <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export function MeasureStrip() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const play = inView && !reduce;

  return (
    <section className="border-y bg-card/40">
      <div ref={ref} className="mx-auto max-w-6xl px-4 py-12">
        <div className="measure-rule mb-8 h-1.5 w-full opacity-40" aria-hidden />
        <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={i > 0 ? "sm:border-l sm:border-border" : ""}
            >
              <Stat {...s} play={play} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
