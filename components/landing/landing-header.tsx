"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "motion/react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const NAV = [
  { label: "How it works", href: "#how" },
  { label: "The proof desk", href: "#proof" },
  { label: "Portfolio", href: "#portfolio" },
];

/** Sticky masthead that condenses on scroll and rules an ink progress line. */
export function LandingHeader() {
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = React.useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setScrolled(v > 0.01);
  });

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "border-b bg-background/85 backdrop-blur"
          : "border-b border-transparent"
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-6xl items-center justify-between px-4 transition-[height] duration-300 ${
          scrolled ? "h-14" : "h-16"
        }`}
      >
        <Logo />

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-[var(--guide-strong)] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            className="hidden sm:inline-flex"
            render={<Link href="/dashboard" />}
          >
            Sign in
          </Button>
          <Button className="ink-sheen" render={<Link href="/dashboard" />}>
            Start free
          </Button>
        </div>
      </div>

      {/* Reading-progress rule, drawn in non-photo blue like a paste-up guide */}
      <motion.div
        style={{ scaleX: reduce ? 0 : progress }}
        className="h-[2px] origin-left bg-[var(--guide-strong)]"
        aria-hidden
      />
    </header>
  );
}
