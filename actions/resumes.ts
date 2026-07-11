"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import * as db from "@/lib/db";
import { sanitizeRichText } from "@/utils/sanitize";
import {
  emptyResumeData,
  resumeDataSchema,
  type Resume,
  type ResumeData,
} from "@/types/resume";

function sanitizeData(data: ResumeData): ResumeData {
  return {
    ...data,
    basics: { ...data.basics, summary: sanitizeRichText(data.basics.summary) },
    experience: data.experience.map((e) => ({
      ...e,
      highlights: sanitizeRichText(e.highlights),
    })),
    projects: data.projects.map((p) => ({
      ...p,
      description: sanitizeRichText(p.description),
    })),
  };
}

export async function createResumeAction(title: string): Promise<Resume> {
  const user = await requireUser();
  const data = emptyResumeData();
  data.basics.fullName = user.name;
  data.basics.email = user.email;
  const resume = await db.createResume(
    user.id,
    title.trim() || "Untitled résumé",
    data
  );
  revalidatePath("/dashboard");
  return resume;
}

export async function saveResumeAction(
  id: string,
  input: { title?: string; data?: unknown }
): Promise<{ ok: true; updatedAt: string } | { ok: false; error: string }> {
  const user = await requireUser();
  let data: ResumeData | undefined;
  if (input.data !== undefined) {
    const parsed = resumeDataSchema.safeParse(input.data);
    if (!parsed.success) {
      return { ok: false, error: "Resume data failed validation" };
    }
    data = sanitizeData(parsed.data);
  }
  const updated = await db.updateResume(id, user.id, {
    title: input.title,
    data,
  });
  if (!updated) return { ok: false, error: "Resume not found" };
  revalidatePath("/dashboard");
  revalidatePath(`/p/${updated.portfolioId}`);
  return { ok: true, updatedAt: updated.updatedAt };
}

export async function deleteResumeAction(id: string): Promise<void> {
  const user = await requireUser();
  await db.deleteResume(id, user.id);
  revalidatePath("/dashboard");
}

export async function duplicateResumeAction(id: string): Promise<Resume | null> {
  const user = await requireUser();
  const existing = await db.getResume(id, user.id);
  if (!existing) return null;
  const copy = await db.createResume(
    user.id,
    `${existing.title} (copy)`,
    existing.data
  );
  revalidatePath("/dashboard");
  return copy;
}
