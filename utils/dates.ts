/** Shared date formatting — plain module so both server (PDF) and client use it. */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2024-06" → "Jun 2024"; anything else passes through untouched. */
export function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value.trim());
  if (!match) return value;
  const monthIndex = Number(match[2]) - 1;
  return monthIndex >= 0 && monthIndex < 12
    ? `${MONTHS[monthIndex]} ${match[1]}`
    : value;
}

export function formatRange(
  start: string,
  end: string,
  current: boolean
): string {
  const from = formatMonth(start);
  const to = current ? "Present" : formatMonth(end);
  if (!from && !to) return "";
  return [from, to].filter(Boolean).join(" — ");
}

/** ISO timestamp → "Jul 11, 2026" — locale/timezone-independent. */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-");
  const m = MONTHS[Number(month) - 1] ?? month;
  return `${m} ${Number(day)}, ${year}`;
}
