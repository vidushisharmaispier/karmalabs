import type { TgAdsRow } from "@/data/tgads-accounts";

export function formatMoney(value: number | undefined, currency: string): string {
  if (value === undefined) return "—";
  const n = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
  const code = currency.trim().toUpperCase();
  if (code === "EUR" || code === "€") return `€${n}`;
  if (code === "USD" || code === "$") return `$${n}`;
  return `${n} ${code || "TON"}`;
}

/** The age to show: the webhook's own wording, or one worked out from days. */
export function ageText(row: Pick<TgAdsRow, "ageLabel" | "ageDays">): string {
  if (row.ageLabel) return row.ageLabel;
  return row.ageDays === undefined ? "—" : formatAge(row.ageDays);
}

/** Days from wording like "2 years 3 months", "1 yr 4 mo" or "14 days". */
export function parseAgeDays(label?: string): number | undefined {
  if (!label) return undefined;
  let days = 0;
  let found = false;
  for (const m of label.toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mos?|m|weeks?|w|days?|d)\b/g)) {
    found = true;
    const n = parseFloat(m[1]);
    const unit = m[2];
    if (unit.startsWith("y")) days += n * 365;
    else if (unit.startsWith("m")) days += n * 30.44;
    else if (unit.startsWith("w")) days += n * 7;
    else days += n;
  }
  return found ? Math.round(days) : undefined;
}

/** "12 days", "5 months", "1 yr 4 mo", "2 years". */
export function formatAge(days: number): string {
  if (days < 31) return `${days} day${days === 1 ? "" : "s"}`;
  const months = Math.floor(days / 30.44);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest ? `${years} yr ${rest} mo` : `${years} year${years === 1 ? "" : "s"}`;
}

/** Whole days from a "YYYY-MM-DD" date to now. */
export function daysSince(date: string, now = new Date()): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.max(0, Math.floor((now.getTime() - Date.UTC(y, m - 1, d)) / 86_400_000));
}
