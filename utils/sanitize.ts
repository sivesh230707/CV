import DOMPurify from "isomorphic-dompurify";

/** Allowlist for rich-text fields produced by the Tiptap editor. */
const RICH_TEXT_CONFIG: Parameters<typeof DOMPurify.sanitize>[1] = {
  ALLOWED_TAGS: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "a",
  ],
  ALLOWED_ATTR: ["href", "target", "rel"],
  ALLOWED_URI_REGEXP: /^https?:/i,
};

export function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html, RICH_TEXT_CONFIG);
}

/** Strip all HTML — for plain-text contexts like PDF rendering. */
export function htmlToPlainText(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
    .replace(/\s+/g, " ")
    .trim();
}

/** Extract list items from rich-text HTML as plain-text lines (for PDF bullets). */
export function htmlToLines(html: string): string[] {
  const items = html.match(/<li[^>]*>([\s\S]*?)<\/li>/gi);
  if (items && items.length > 0) {
    return items
      .map((li) => htmlToPlainText(li))
      .filter((s) => s.length > 0);
  }
  const paras = html.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (paras && paras.length > 0) {
    return paras.map((p) => htmlToPlainText(p)).filter((s) => s.length > 0);
  }
  const text = htmlToPlainText(html);
  return text ? [text] : [];
}
