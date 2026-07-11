import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { ResumePdf } from "@/components/pdf/resume-pdf";
import { appUrl } from "@/lib/env";
import * as db from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public PDF export — portfolios are public, so their PDFs are too. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await params;
  const resume = await db.getResumeByPortfolioId(portfolioId);
  if (!resume) {
    return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
  }

  // ?src=qr lets the portfolio page count scans separately from clicks.
  const portfolioUrl = `${appUrl()}/p/${portfolioId}?src=qr`;
  const qrDataUrl = await QRCode.toDataURL(portfolioUrl, {
    margin: 0,
    width: 240,
    color: { dark: "#1a2129", light: "#ffffff" },
  });

  const buffer = await renderToBuffer(
    <ResumePdf
      data={resume.data}
      qrDataUrl={qrDataUrl}
      portfolioUrl={portfolioUrl}
    />
  );

  const filename = (resume.data.basics.fullName || resume.title || "resume")
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename || "resume"}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
