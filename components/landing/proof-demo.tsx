"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { EASE } from "@/components/landing/motion-presets";

/**
 * Signature moment: a weak résumé bullet is marked up live with proofreading
 * marks in non-photo blue, then re-set as a strong, quantified line. This is
 * the AI editor, shown rather than described.
 */

type Edit = {
  weak: React.ReactNode;
  note: string;
  strong: string;
};

const edits: Edit[] = [
  {
    weak: (
      <>
        Was <mark data-strike>responsible for</mark> the website and{" "}
        <mark data-strike>helped</mark> improve things over time.
      </>
    ),
    note: "vague verb · no result",
    strong:
      "Led the web platform rebuild, cutting page-load time 38% for 120k weekly users.",
  },
  {
    weak: (
      <>
        <mark data-strike>Did</mark> a lot of work on the checkout and it{" "}
        <mark data-strike>went well</mark>.
      </>
    ),
    note: "quantify the outcome",
    strong:
      "Shipped a redesigned checkout that lifted conversion 11% in the first quarter.",
  },
  {
    weak: (
      <>
        <mark data-strike>Good at</mark> working with people and{" "}
        <mark data-strike>helping</mark> the team.
      </>
    ),
    note: "show scope & impact",
    strong: "Mentored four engineers to senior scope and ran the frontend guild.",
  },
];

export function ProofDemo() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [i, setI] = React.useState(0);
  const [struck, setStruck] = React.useState(false);
  const [revealed, setRevealed] = React.useState(false);

  const edit = edits[i];

  // Sequence per edit: strike weak words → reveal strong line → hold → next.
  React.useEffect(() => {
    if (reduce || !inView) {
      setStruck(true);
      setRevealed(true);
      return;
    }
    setStruck(false);
    setRevealed(false);
    const t1 = setTimeout(() => setStruck(true), 600);
    const t2 = setTimeout(() => setRevealed(true), 1300);
    const t3 = setTimeout(() => setI((v) => (v + 1) % edits.length), 4200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [i, inView, reduce]);

  return (
    <section id="proof" className="border-t">
      <div ref={ref} className="mx-auto max-w-6xl px-4 py-24">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
              The proof desk
            </p>
            <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
              Every weak line,
              <br />
              marked and re-set.
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              The AI editor reads your draft like a copy chief — striking limp
              verbs, flagging missing numbers, and re-setting each bullet as a
              strong, quantified line. You approve every change.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                "Achievement bullets from rough notes",
                "Grammar and tone, fixed in place",
                "Keyword coverage against any job post",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm bg-primary/12 text-primary">
                    <Sparkles className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* The galley being proofed */}
          <div className="paper-sheet relative rounded-md p-8 sm:p-10">
            <div className="flex items-center justify-between border-b border-[#232a30]/10 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#232a30]/50">
                Galley · experience
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={edit.note}
                  initial={reduce ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: struck ? 1 : 0, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-1.5 rounded-sm border border-dashed border-[var(--guide-strong)] px-2 py-0.5 font-mono text-[10px] text-[var(--guide-strong)]"
                >
                  <Sparkles className="size-3" />
                  {edit.note}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="mt-6 min-h-[8.5rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={i}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* weak line with animated strikes */}
                  <p
                    className="proof-line text-lg leading-relaxed text-[#232a30]"
                    data-struck={struck}
                  >
                    {edit.weak}
                  </p>

                  {/* editor's caret + strong re-set line */}
                  <div className="mt-5 flex gap-3">
                    <span className="mt-1 select-none font-mono text-[var(--guide-strong)]">
                      ›
                    </span>
                    <AnimatePresence mode="wait">
                      {revealed && (
                        <motion.p
                          key={`s-${i}`}
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className="text-lg font-medium leading-relaxed text-[#1a2129]"
                        >
                          {edit.strong}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* progress pips for the three edits */}
            <div className="mt-6 flex gap-1.5">
              {edits.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === i
                      ? "w-6 bg-[var(--guide-strong)]"
                      : "w-1.5 bg-[#232a30]/15"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
