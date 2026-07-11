import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { htmlToPlainText } from "@/utils/sanitize";
import * as db from "@/lib/db";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ portfolioId: string }>;
  searchParams: Promise<{ src?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { portfolioId } = await params;
  const resume = await db.getResumeByPortfolioId(portfolioId);
  if (!resume) return { title: "Portfolio not found" };
  const { basics } = resume.data;
  const description =
    htmlToPlainText(basics.summary).slice(0, 160) ||
    `${basics.fullName}'s portfolio — experience, projects, and résumé.`;
  return {
    title: `${basics.fullName || "Portfolio"} — ${basics.headline || "Portfolio"}`,
    description,
    openGraph: {
      title: basics.fullName || "Portfolio",
      description,
      type: "profile",
    },
    twitter: { card: "summary" },
  };
}

export default async function PortfolioPage({ params, searchParams }: Props) {
  const [{ portfolioId }, { src }] = await Promise.all([params, searchParams]);
  const resume = await db.getResumeByPortfolioId(portfolioId);
  if (!resume) notFound();

  // Analytics: QR scans arrive with ?src=qr; everything else is a view.
  db.recordPortfolioEvent(portfolioId, src === "qr" ? "qr_scan" : "view").catch(
    () => {}
  );

  return (
    <PortfolioView
      data={resume.data}
      pdfUrl={`/api/portfolio/${portfolioId}/pdf`}
    />
  );
}
