import type { Variants } from "motion/react";

/** Editorial easing — type settling onto its baseline. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Rise + fade, used for most scroll reveals. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/** Container that staggers its children's reveal. */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

/** Shared viewport config: play once, a little before fully in view. */
export const inview = { once: true, margin: "-80px" } as const;
