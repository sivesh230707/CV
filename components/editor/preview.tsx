"use client";

import * as React from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { sanitizeRichText } from "@/utils/sanitize";
import { formatRange } from "@/utils/dates";
import type { ResumeData } from "@/types/resume";
import { cn } from "@/lib/utils";

/**
 * The live sheet. Always paper-colored regardless of app theme — a document
 * doesn't have a dark mode. With guides on, the baseline grid and margin
 * frame render in non-photo blue, exactly like a paste-up board.
 */
export function ResumePreview({
  data,
  showGuides,
}: {
  data: ResumeData;
  showGuides: boolean;
}) {
  const { basics } = data;
  const hasContact = [
    basics.email,
    basics.phone,
    basics.location,
    basics.website,
    basics.linkedin,
    basics.github,
  ].some(Boolean);

  return (
    <div
      className={cn(
        "paper-sheet mx-auto min-h-[52rem] w-full max-w-2xl rounded-sm",
        showGuides && "margin-guides"
      )}
    >
      <div
        className={cn("px-10 py-12 sm:px-12", showGuides && "baseline-guides")}
      >
        {/* Masthead */}
        <header>
          <h1 className="font-display text-4xl leading-tight text-[#1a2129]">
            {basics.fullName || "Your Name"}
          </h1>
          {basics.headline && (
            <p className="mt-1 text-sm font-medium text-[#232a30]/70">
              {basics.headline}
            </p>
          )}
          {hasContact && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#232a30]/60">
              {basics.email && (
                <ContactItem
                  icon={Mail}
                  text={basics.email}
                  href={`mailto:${basics.email}`}
                />
              )}
              {basics.phone && (
                <ContactItem
                  icon={Phone}
                  text={basics.phone}
                  href={`tel:${basics.phone.replace(/[^+\d]/g, "")}`}
                />
              )}
              {basics.location && (
                <ContactItem icon={MapPin} text={basics.location} />
              )}
              {basics.website && (
                <ContactItem
                  icon={Globe}
                  text={stripProtocol(basics.website)}
                  href={ensureHttp(basics.website)}
                />
              )}
              {basics.linkedin && (
                <ContactItem
                  icon={LinkedinIcon}
                  text={stripProtocol(basics.linkedin)}
                  href={ensureHttp(basics.linkedin)}
                />
              )}
              {basics.github && (
                <ContactItem
                  icon={GithubIcon}
                  text={stripProtocol(basics.github)}
                  href={ensureHttp(basics.github)}
                />
              )}
            </div>
          )}
        </header>

        {basics.summary && (
          <SheetSection label="Summary">
            <Rich html={basics.summary} />
          </SheetSection>
        )}

        {data.experience.length > 0 && (
          <SheetSection label="Experience">
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm font-semibold text-[#1a2129]">
                      {exp.role || "Role"}
                      {exp.company && (
                        <span className="font-normal text-[#232a30]/70">
                          {" "}
                          · {exp.company}
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-[10px] text-[#232a30]/55">
                      {formatRange(exp.startDate, exp.endDate, exp.current)}
                    </p>
                  </div>
                  {exp.location && (
                    <p className="text-[11px] text-[#232a30]/55">
                      {exp.location}
                    </p>
                  )}
                  {exp.highlights && (
                    <Rich html={exp.highlights} className="mt-1.5" />
                  )}
                </div>
              ))}
            </div>
          </SheetSection>
        )}

        {data.education.length > 0 && (
          <SheetSection label="Education">
            <div className="space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm font-semibold text-[#1a2129]">
                      {edu.institution || "Institution"}
                    </p>
                    <p className="font-mono text-[10px] text-[#232a30]/55">
                      {formatRange(edu.startDate, edu.endDate, false)}
                    </p>
                  </div>
                  <p className="text-xs text-[#232a30]/75">
                    {[edu.degree, edu.field].filter(Boolean).join(", ")}
                  </p>
                  {edu.details && (
                    <p className="mt-0.5 text-xs text-[#232a30]/60">
                      {edu.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </SheetSection>
        )}

        {data.skills.length > 0 && (
          <SheetSection label="Skills">
            <div className="space-y-1.5">
              {data.skills.map((group) => (
                <p key={group.id} className="text-xs text-[#232a30]/80">
                  {group.category && (
                    <span className="font-semibold text-[#1a2129]">
                      {group.category}:{" "}
                    </span>
                  )}
                  {group.items.join(" · ")}
                </p>
              ))}
            </div>
          </SheetSection>
        )}

        {data.projects.length > 0 && (
          <SheetSection label="Projects">
            <div className="space-y-3">
              {data.projects.map((project) => (
                <div key={project.id}>
                  <p className="text-sm font-semibold text-[#1a2129]">
                    {project.name || "Project"}
                    {project.url && (
                      <a
                        href={ensureHttp(project.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2 font-mono text-[10px] font-normal text-[#232a30]/55 underline decoration-[#232a30]/20 underline-offset-2 transition-colors hover:text-[var(--guide-strong)] hover:decoration-[var(--guide-strong)]"
                      >
                        {stripProtocol(project.url)}
                      </a>
                    )}
                  </p>
                  {project.description && (
                    <Rich html={project.description} className="mt-0.5" />
                  )}
                  {project.tech.length > 0 && (
                    <p className="mt-0.5 font-mono text-[10px] text-[#232a30]/55">
                      {project.tech.join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </SheetSection>
        )}
      </div>
    </div>
  );
}

function SheetSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <h2 className="border-b border-[#232a30]/15 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#232a30]/55">
        {label}
      </h2>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

function ContactItem({
  icon: Icon,
  text,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  href?: string;
}) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 underline decoration-[#232a30]/20 underline-offset-2 transition-colors hover:text-[var(--guide-strong)] hover:decoration-[var(--guide-strong)]"
      >
        <Icon className="size-3" />
        {text}
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1">
      <Icon className="size-3" />
      {text}
    </span>
  );
}

function Rich({ html, className }: { html: string; className?: string }) {
  const clean = React.useMemo(() => sanitizeRichText(html), [html]);
  if (looksLikePlainText(html)) {
    return (
      <p className={cn("text-xs leading-relaxed text-[#232a30]/80", className)}>
        {html}
      </p>
    );
  }
  return (
    <div
      className={cn(
        "text-xs leading-relaxed text-[#232a30]/80 [&_li]:mt-0.5 [&_p+p]:mt-1 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4",
        className
      )}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}

function looksLikePlainText(value: string): boolean {
  return !/<[a-z][\s\S]*>/i.test(value);
}

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function ensureHttp(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
