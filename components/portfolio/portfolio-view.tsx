"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  Download,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { sanitizeRichText } from "@/utils/sanitize";
import { formatRange } from "@/utils/dates";
import type { ResumeData } from "@/types/resume";

/**
 * The universal portfolio template. One layout for every user: sections
 * render only when they have content, so sparse and dense résumés both
 * hold their shape. Signature: the hero name settles onto a drawn baseline.
 */
export function PortfolioView({
  data,
  pdfUrl,
}: {
  data: ResumeData;
  pdfUrl: string;
}) {
  const { basics } = data;
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);

  // Reading progress, drawn like a ruler filling along the top edge.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  // Scroll-triggered reveals via GSAP.
  React.useEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
          }
        );
      });
      // Skill chips cascade in a fast stagger within their group.
      gsap.utils.toArray<HTMLElement>("[data-chips]").forEach((group) => {
        gsap.fromTo(
          group.children,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.045,
            ease: "power2.out",
            scrollTrigger: { trigger: group, start: "top 88%" },
          }
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleY: 0 },
          {
            scaleY: 1,
            transformOrigin: "top",
            duration: 1.1,
            ease: "power2.inOut",
            scrollTrigger: { trigger: el, start: "top 80%" },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduce]);

  const firstName = (basics.fullName || "Portfolio").split(" ")[0];

  return (
    <div ref={rootRef} className="min-h-svh bg-background text-foreground">
      {/* Reading-progress ruler */}
      <motion.div
        style={{ scaleX: reduce ? 1 : progress }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-[var(--guide-strong)]"
        aria-hidden
      />
      {/* Minimal header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-transparent bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <span className="font-mono text-xs tracking-[0.18em] uppercase text-muted-foreground">
            {basics.fullName || "Portfolio"}
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button size="sm" render={<a href={pdfUrl} download />}>
              <Download className="size-4" />
              Résumé PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Hero: type settling onto its baseline */}
      <section className="relative flex min-h-svh flex-col justify-center overflow-hidden px-5">
        <div className="mx-auto w-full max-w-4xl">
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="font-mono text-xs uppercase tracking-[0.24em] text-primary"
          >
            {basics.headline || "Portfolio"}
          </motion.p>

          <h1
            className="font-display mt-5 text-[clamp(3rem,11vw,7.5rem)] leading-[0.95]"
            aria-label={basics.fullName || "Portfolio"}
          >
            {(basics.fullName || "Portfolio").split(" ").map((word, wi) => (
              <span key={wi} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    delay: 0.35 + wi * 0.12,
                    duration: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* the baseline the name settles on */}
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.45, duration: 0.9, ease: "easeInOut" }}
            style={{ transformOrigin: "left" }}
            className="mt-2 h-px w-full max-w-xl bg-[var(--guide-strong)]"
          />

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground"
          >
            {basics.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {basics.location}
              </span>
            )}
            {basics.email && (
              <a
                href={`mailto:${basics.email}`}
                className="inline-flex items-center gap-1.5 hover:text-primary"
              >
                <Mail className="size-3.5" />
                {basics.email}
              </a>
            )}
            {basics.website && (
              <ExtLink href={basics.website} icon={Globe} label="Website" />
            )}
            {basics.linkedin && (
              <ExtLink href={basics.linkedin} icon={LinkedinIcon} label="LinkedIn" />
            )}
            {basics.github && (
              <ExtLink href={basics.github} icon={GithubIcon} label="GitHub" />
            )}
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground"
          aria-hidden
        >
          <ArrowDown className="size-4 animate-bounce" />
        </motion.div>
      </section>

      <main className="mx-auto max-w-4xl px-5 pb-28">
        {basics.summary && (
          <PortfolioSection label="About">
            <div
              data-reveal
              className="max-w-2xl text-lg leading-relaxed text-foreground/85 [&_p+p]:mt-3"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(basics.summary),
              }}
            />
          </PortfolioSection>
        )}

        {data.experience.length > 0 && (
          <PortfolioSection label="Experience">
            <div className="relative">
              <div
                data-rule
                className="absolute bottom-2 left-[3px] top-2 w-px bg-[var(--guide-strong)]/50"
                aria-hidden
              />
              <div className="space-y-12">
                {data.experience.map((exp) => (
                  <article key={exp.id} data-reveal className="relative pl-8">
                    <span
                      className="dot-pulse absolute left-0 top-2 size-[7px] rounded-full bg-[var(--guide-strong)]"
                      aria-hidden
                    />
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatRange(exp.startDate, exp.endDate, exp.current)}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl">
                      {exp.role}
                      {exp.company && (
                        <span className="text-muted-foreground"> · {exp.company}</span>
                      )}
                    </h3>
                    {exp.highlights && (
                      <div
                        className="mt-3 max-w-2xl space-y-1.5 text-[15px] leading-relaxed text-foreground/80 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:content-['—'] [&_li]:before:text-[var(--guide-strong)] [&_ul]:space-y-1.5"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeRichText(exp.highlights),
                        }}
                      />
                    )}
                  </article>
                ))}
              </div>
            </div>
          </PortfolioSection>
        )}

        {data.projects.length > 0 && (
          <PortfolioSection label="Projects">
            <div className="grid gap-5 sm:grid-cols-2">
              {data.projects.map((project) => {
                const inner = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl">{project.name}</h3>
                      {project.url && (
                        <ExternalLink className="mt-1 size-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                      )}
                    </div>
                    {project.description && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {project.description.replace(/<[^>]+>/g, "")}
                      </p>
                    )}
                    {project.tech.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.tech.map((t) => (
                          <Badge key={t} variant="secondary" className="font-mono text-[10px]">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </>
                );
                const cardClass =
                  "group block h-full rounded-lg border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--guide-strong)]/60 hover:shadow-lg";
                return (
                  <div key={project.id} data-reveal>
                    {project.url ? (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className={cardClass}
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className={cardClass}>{inner}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </PortfolioSection>
        )}

        {data.skills.length > 0 && (
          <PortfolioSection label="Skills">
            <div className="space-y-5">
              {data.skills.map((group) => (
                <div key={group.id} data-reveal>
                  {group.category && (
                    <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {group.category}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2" data-chips>
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border px-3 py-1 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--guide-strong)]/60 hover:text-primary"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </PortfolioSection>
        )}

        {data.education.length > 0 && (
          <PortfolioSection label="Education">
            <div className="space-y-6">
              {data.education.map((edu) => (
                <div key={edu.id} data-reveal>
                  <p className="font-mono text-xs text-muted-foreground">
                    {formatRange(edu.startDate, edu.endDate, false)}
                  </p>
                  <h3 className="font-display mt-1 text-xl">{edu.institution}</h3>
                  <p className="text-sm text-muted-foreground">
                    {[edu.degree, edu.field].filter(Boolean).join(", ")}
                  </p>
                  {edu.details && (
                    <p className="mt-1 text-sm text-foreground/75">{edu.details}</p>
                  )}
                </div>
              ))}
            </div>
          </PortfolioSection>
        )}

        {/* Contact close */}
        <section data-reveal className="mt-28 border-t pt-14 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
            Get in touch
          </p>
          <h2 className="font-display mt-4 text-4xl sm:text-5xl">
            Let&apos;s work together{firstName !== "Portfolio" ? `, say hi to ${firstName}` : ""}.
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {basics.email && (
              <Button size="lg" render={<a href={`mailto:${basics.email}`} />}>
                <Mail className="size-4" />
                {basics.email}
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              render={<a href={pdfUrl} download />}
            >
              <Download className="size-4" />
              Download résumé
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center">
        <p className="font-mono text-[11px] text-muted-foreground">
          Published with Get hired
        </p>
      </footer>
    </div>
  );
}

function PortfolioSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-24">
      <p
        data-reveal
        className="mb-8 font-mono text-xs uppercase tracking-[0.24em] text-primary"
      >
        {label}
      </p>
      {children}
    </section>
  );
}

function ExtLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  const url = /^https?:\/\//i.test(href) ? href : `https://${href}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
    >
      <Icon className="size-3.5" />
      {label}
    </a>
  );
}
