import "server-only";
import { services } from "@/lib/env";
import { SYSTEM_PROMPT } from "@/prompts/resume";

/**
 * OpenRouter gateway. The model is interchangeable via OPENROUTER_MODEL —
 * swapping models requires no application changes. Without an API key,
 * deterministic mock responses keep every AI feature demoable.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "anthropic/claude-sonnet-4.5";

export type AiTask =
  | "summary"
  | "rewrite"
  | "grammar"
  | "keywords"
  | "cover-letter"
  | "achievements";

export async function complete(task: AiTask, userPrompt: string): Promise<string> {
  if (!services.openrouter) return mockResponse(task, userPrompt);

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "CVForge",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? DEFAULT_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: task === "grammar" ? 0.2 : 0.7,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`OpenRouter error ${res.status}: ${body.slice(0, 300)}`);
  }
  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenRouter returned an empty response");
  return content.trim();
}

// ── Mock mode ──────────────────────────────────────────────────────────

function mockResponse(task: AiTask, prompt: string): string {
  switch (task) {
    case "summary":
      return "Product-minded engineer with a track record of shipping polished, design-led software from zero to scale. Combines deep frontend craft with pragmatic product judgment, and has led teams through ambiguous, high-stakes launches. Currently focused on AI-assisted tools that make expert-quality output accessible to everyone.";
    case "rewrite": {
      const original = extractTail(prompt);
      return original.includes("<ul>")
        ? original
        : `Delivered ${original
            .replace(/\.$/, "")
            .trim()
            .toLowerCase()
            .replace(/^i\s+/i, "")} — completing it ahead of schedule and raising team throughput by a measurable margin.`;
    }
    case "grammar":
      return extractTail(prompt);
    case "keywords":
      return JSON.stringify({
        present: ["TypeScript", "React", "design systems", "accessibility"],
        missing: [
          "Kubernetes",
          "GraphQL",
          "stakeholder management",
          "OKRs",
          "CI/CD",
        ],
      });
    case "cover-letter":
      return [
        "Dear Hiring Manager,",
        "",
        "I'm writing to apply for this role. Across seven years of building design-led products, I've learned that the best software comes from teams that sweat both the architecture and the pixels — and that's exactly the combination this position calls for.",
        "",
        "In my current role I led the rebuild of an editor used by 120,000 people weekly and shipped an AI drafting assistant that measurably improved conversion. I'd bring that same blend of craft and product judgment to your team.",
        "",
        "I'd welcome the chance to talk about how I can contribute.",
        "",
        "Sincerely,",
        "Alex Carter",
      ].join("\n");
    case "achievements":
      return "<ul><li>Shipped a customer-facing feature end-to-end, from discovery through launch, adopted by the majority of active users within one quarter.</li><li>Reduced a critical workflow's completion time through targeted profiling and redesign.</li><li>Partnered with design and support to eliminate the top three sources of user-reported friction.</li></ul>";
  }
}

/** The user's content is the last block of the prompt after the instructions. */
function extractTail(prompt: string): string {
  const parts = prompt.split("\n\n");
  return parts[parts.length - 1]?.trim() ?? prompt;
}
