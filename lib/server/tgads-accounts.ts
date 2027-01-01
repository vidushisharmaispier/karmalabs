/**
 * Loads the Telegram Ads accounts for /tgads/acc-preview from the accounts
 * status API on your droplet (GET /api/tg-ads-accounts). Runs on the server
 * only, so the key is never sent to visitors. The API already returns only
 * your stock accounts, each with status "ready" or "borrowed".
 *
 * Env:
 *   TG_ADS_ACCOUNTS_URL  required: https://<your-domain>/api/tg-ads-accounts
 *   TG_ADS_STATUS_KEY    the API key (falls back to TG_ADS_KEY, as the API does)
 *
 * Without a URL or key the page falls back to the hand-written list in
 * data/tgads-accounts.ts.
 */

import { tgAdsAccounts, type TgAdsRow } from "@/data/tgads-accounts";
import { daysSince, parseAgeDays } from "@/lib/tgads-format";

/** How often the page fetches fresh numbers, in seconds. */
export const TGADS_REFRESH_SECONDS = 300;

export type TgAdsSource = "webhook" | "manual" | "error";

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | undefined => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : undefined);

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

const num = (v: unknown): number | undefined => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v.replace(/[,\s]/g, "")) : NaN;
  return Number.isFinite(n) ? n : undefined;
};

const isoDate = (v: unknown): string | undefined => {
  const s = str(v);
  return s && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : undefined;
};

/** One webhook account → one ledger row. Accounts without a code are skipped. */
function toRow(a: Raw): TgAdsRow | null {
  const label = str(a.code) ?? str(a.label);
  if (!label) return null;

  const age = obj(a.age) ?? {};
  const ageLabel = str(age.label) ?? str(a.age);
  const created = isoDate(age.created_on) ?? isoDate(age.created_at) ?? isoDate(age.since) ?? isoDate(a.created_on) ?? isoDate(a.created_at);
  const months = num(age.months);
  const ageDays =
    num(age.days) ??
    (months !== undefined ? Math.round(months * 30.44) : undefined) ??
    (created ? daysSince(created) : undefined) ??
    parseAgeDays(ageLabel);

  const ads = obj(a.ads);
  const niche = a.niche ?? a.niches;
  const niches = Array.isArray(niche)
    ? niche.map(str).filter((n): n is string => !!n)
    : str(niche)
        ?.split(/\s*,\s*/)
        .filter(Boolean);

  const viewUrl = str(a.view_url);

  return {
    label,
    name: str(a.name),
    niches: niches?.length ? niches : undefined,
    ageDays,
    ageLabel,
    currency: str(a.currency) ?? "TON",
    totalSpent: num(a.total_spent),
    balance: num(a.balance),
    adsActive: ads ? num(ads.active) : undefined,
    adsTotal: ads ? num(ads.total) : undefined,
    views: num(a.views),
    cpm: num(a.avg_cpm),
    // "ready" (available to rent) or "borrowed" (rented, reserved or in use)
    status: str(a.status) ?? (a.available === false ? "borrowed" : "ready"),
    viewUrl: viewUrl && /^https?:\/\//i.test(viewUrl) ? viewUrl : undefined,
  };
}

/** The hand-written list, for when the webhook isn't set up. */
function manualRows(): TgAdsRow[] {
  const now = new Date();
  return tgAdsAccounts.map((a) => ({
    label: a.label,
    niches: a.niches,
    ageDays: daysSince(a.createdOn, now),
    currency: a.currency,
    totalSpent: a.totalSpent,
    balance: a.balance,
    adsTotal: a.adsTotal,
    adsActive: a.adsActive,
    views: a.views,
    cpm: a.cpm,
    status: a.status,
    screenshot: a.screenshot,
  }));
}

export async function loadTgAdsAccounts(): Promise<{ rows: TgAdsRow[]; source: TgAdsSource }> {
  const url = process.env.TG_ADS_ACCOUNTS_URL;
  const key = process.env.TG_ADS_STATUS_KEY || process.env.TG_ADS_KEY;
  if (!url || !key) {
    console.warn(
      "[tgads] TG_ADS_ACCOUNTS_URL or the API key (TG_ADS_STATUS_KEY / TG_ADS_KEY) isn't set, so /tgads/acc-preview shows the list in data/tgads-accounts.ts.",
    );
    return { rows: manualRows(), source: "manual" };
  }

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": key, Accept: "application/json" },
      next: { revalidate: TGADS_REFRESH_SECONDS },
      signal: AbortSignal.timeout(15_000),
    });
    const text = await res.text();
    // Debug: the API's full response, exactly as received (local dev only).
    if (process.env.NODE_ENV !== "production") {
      console.log(`[tgads] raw API response (HTTP ${res.status}):`);
      console.log(text);
    }
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    const data = obj(parsed);
    if (!res.ok || !data || data.ok === false) {
      console.error(`[tgads] Accounts API answered ${res.status}: ${str(data?.error) ?? "no error message"}`);
      return { rows: [], source: "error" };
    }
    const list = Array.isArray(data.accounts) ? data.accounts : [];
    const rows = list
      .map((a) => obj(a))
      .filter((a): a is Raw => !!a)
      .map(toRow)
      .filter((r): r is TgAdsRow => !!r);
    return { rows, source: "webhook" };
  } catch (err) {
    console.error("[tgads] Couldn't reach the accounts API:", err instanceof Error ? err.message : err);
    return { rows: [], source: "error" };
  }
}
