"use server";

import { requireUser } from "@/lib/auth";
import { complete, type AiTask } from "@/lib/ai";
import { checkRateLimit } from "@/lib/ratelimit";
import { sanitizeRichText } from "@/utils/sanitize";
import {
  summaryPrompt,
  rewritePrompt,
  grammarPrompt,
  keywordsPrompt,
  coverLetterPrompt,
  achievementPrompt,
} from "@/prompts/resume";
import { resumeDataSchema } from "@/types/resume";

export type AiResult =
  | { ok: true; content: string }
  | { ok: false; error: string };

async function runTask(task: AiTask, prompt: string): Promise<AiResult> {
  const user = await requireUser();
  const { ok } = await checkRateLimit(`${user.id}:${task}`);
  if (!ok) {
    return {
      ok: false,
      error: "You've hit the AI request limit — try again in a minute.",
    };
  }
  try {
    const content = await complete(task, prompt);
    return { ok: true, content };
  } catch (err) {
    console.error(`AI task ${task} failed:`, err);
    return {
      ok: false,
      error: "The AI request failed. Check your connection and try again.",
    };
  }
}

export async function aiSummary(
  data: unknown,
  targetRole?: string
): Promise<AiResult> {
  const parsed = resumeDataSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: "Invalid resume data" };
  return runTask("summary", summaryPrompt(parsed.data, targetRole));
}

export async function aiRewrite(
  text: string,
  instruction?: string
): Promise<AiResult> {
  if (!text.trim()) return { ok: false, error: "Nothing to rewrite yet" };
  const result = await runTask("rewrite", rewritePrompt(text, instruction));
  return result.ok
    ? { ok: true, content: sanitizeRichText(result.content) }
    : result;
}

export async function aiGrammar(text: string): Promise<AiResult> {
  if (!text.trim()) return { ok: false, error: "Nothing to check yet" };
  const result = await runTask("grammar", grammarPrompt(text));
  return result.ok
    ? { ok: true, content: sanitizeRichText(result.content) }
    : result;
}

export type KeywordReport = { present: string[]; missing: string[] };

export async function aiKeywords(
  data: unknown,
  jobDescription: string
): Promise<{ ok: true; report: KeywordReport } | { ok: false; error: string }> {
  const parsed = resumeDataSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: "Invalid resume data" };
  if (!jobDescription.trim())
    return { ok: false, error: "Paste a job description first" };
  const result = await runTask(
    "keywords",
    keywordsPrompt(parsed.data, jobDescription)
  );
  if (!result.ok) return result;
  try {
    const jsonText = result.content.replace(/^```(json)?|```$/gm, "").trim();
    const report = JSON.parse(jsonText) as KeywordReport;
    return {
      ok: true,
      report: {
        present: (report.present ?? []).slice(0, 10).map(String),
        missing: (report.missing ?? []).slice(0, 10).map(String),
      },
    };
  } catch {
    return { ok: false, error: "Couldn't parse the keyword report — try again" };
  }
}

export async function aiCoverLetter(
  data: unknown,
  jobDescription: string
): Promise<AiResult> {
  const parsed = resumeDataSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: "Invalid resume data" };
  if (!jobDescription.trim())
    return { ok: false, error: "Paste a job description first" };
  return runTask("cover-letter", coverLetterPrompt(parsed.data, jobDescription));
}

export async function aiAchievements(
  role: string,
  notes: string
): Promise<AiResult> {
  if (!notes.trim())
    return { ok: false, error: "Add a few rough notes first" };
  const result = await runTask(
    "achievements",
    achievementPrompt(role || "professional", notes)
  );
  return result.ok
    ? { ok: true, content: sanitizeRichText(result.content) }
    : result;
}
