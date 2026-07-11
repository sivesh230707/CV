import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { EditorShell } from "@/components/editor/editor-shell";
import { getUser, loginUrl } from "@/lib/auth";
import { appUrl } from "@/lib/env";
import * as db from "@/lib/db";

export const metadata: Metadata = { title: "Editor" };
export const dynamic = "force-dynamic";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(loginUrl(`/editor/${id}`));

  const resume = await db.getResume(id, user.id);
  if (!resume) notFound();

  return (
    <EditorShell
      resume={resume}
      portfolioUrl={`${appUrl()}/p/${resume.portfolioId}`}
      pdfUrl={`/api/portfolio/${resume.portfolioId}/pdf`}
    />
  );
}
