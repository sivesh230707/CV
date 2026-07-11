import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/app-header";
import { NewResumeDialog } from "@/components/dashboard/new-resume-dialog";
import { ResumeCard } from "@/components/dashboard/resume-card";
import { getUser, loginUrl } from "@/lib/auth";
import { appUrl } from "@/lib/env";
import * as db from "@/lib/db";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect(loginUrl("/dashboard"));

  const resumes = await db.listResumes(user.id);
  const stats = await Promise.all(
    resumes.map((r) => db.getPortfolioStats(r.portfolioId))
  );

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />
      <main className="drafting-desk flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                The flat file
              </p>
              <h1 className="font-display mt-1 text-4xl">Your résumés</h1>
            </div>
            <NewResumeDialog />
          </div>

          {resumes.length === 0 ? (
            <div className="mt-16 flex flex-col items-center rounded-lg border border-dashed py-20 text-center">
              <p className="font-display text-2xl">The desk is clear.</p>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Create your first résumé and the AI editor will help you draft
                every section.
              </p>
              <div className="mt-6">
                <NewResumeDialog />
              </div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {resumes.map((resume, i) => (
                <ResumeCard
                  key={resume.id}
                  resume={resume}
                  stats={stats[i]}
                  portfolioUrl={`${appUrl()}/p/${resume.portfolioId}`}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
