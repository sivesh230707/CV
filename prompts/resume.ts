import type { ResumeData } from "@/types/resume";

export const SYSTEM_PROMPT = `You are an expert résumé writer and ATS optimization specialist.
Rules:
- Write tight, achievement-led bullet points: strong verb, concrete scope, measurable result.
- Never invent employers, dates, degrees, or numbers the candidate did not provide; if a metric is missing, write the bullet without one.
- Match the candidate's seniority and industry vocabulary.
- Return ONLY the requested content with no preamble, labels, or commentary.`;

export function summaryPrompt(data: ResumeData, targetRole?: string): string {
  return `Write a 2–3 sentence professional summary for this candidate${
    targetRole ? `, targeting the role of ${targetRole}` : ""
  }. Plain text only.

Candidate data:
${JSON.stringify(data, null, 2)}`;
}

export function rewritePrompt(text: string, instruction?: string): string {
  return `Rewrite the following résumé content to be stronger and more concise${
    instruction ? `. Additional instruction: ${instruction}` : ""
  }. Preserve the original meaning and any HTML structure (keep <ul>/<li> if present).

${text}`;
}

export function grammarPrompt(text: string): string {
  return `Fix grammar, spelling, and punctuation in the following résumé content. Change nothing else — keep wording, tone, and any HTML structure intact.

${text}`;
}

export function keywordsPrompt(data: ResumeData, jobDescription: string): string {
  return `Compare this résumé against the job description. Return a JSON object with exactly two keys:
"present": up to 10 important keywords from the job description that the résumé already covers,
"missing": up to 10 important keywords from the job description the résumé should add.
Return only the JSON object.

Résumé:
${JSON.stringify(data)}

Job description:
${jobDescription}`;
}

export function coverLetterPrompt(
  data: ResumeData,
  jobDescription: string
): string {
  return `Write a one-page cover letter (3–4 paragraphs, plain text) for this candidate applying to the following job. Ground every claim in the résumé data; do not invent experience.

Résumé:
${JSON.stringify(data)}

Job description:
${jobDescription}`;
}

export function achievementPrompt(role: string, rawNotes: string): string {
  return `Turn these rough notes from a ${role} into 3–5 achievement-led résumé bullets. Return an HTML unordered list (<ul><li>…</li></ul>) and nothing else.

Notes:
${rawNotes}`;
}
