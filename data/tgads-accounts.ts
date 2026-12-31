/**
 * Telegram Ads accounts shown on /tgads/acc-preview.
 *
 * The page normally loads accounts from the n8n webhook (see
 * lib/server/tgads-accounts.ts). The list at the bottom of this file is only
 * used when TG_ADS_KEY isn't set, e.g. for adding accounts by hand.
 *
 * To add an account by hand: put its (blurred) screenshot in
 * public/tgads-accounts/ and add an entry below. Leave out any figure you
 * don't have: the table shows "—" for it. Dates are "YYYY-MM-DD".
 *
 * `label` is what visitors see (e.g. "TGA-01"). Never put the real account
 * name, ID or owner here: the page is public.
 */

export type TgAdsCurrency = "TON" | "EUR" | "USD";

export type TgAdsStatus = "Ready" | "Active" | "Reserved";

export interface TgAdsAccount {
  label: string;
  /** Date the ads account was created; account age is worked out from it. */
  createdOn: string;
  currency: TgAdsCurrency;
  /** Everything spent on ads so far. */
  totalSpent: number;
  /** Balance available to spend now. */
  balance: number;
  adsTotal?: number;
  adsActive?: number;
  views?: number;
  clicks?: number;
  /** Average cost per 1,000 views. */
  cpm?: number;
  /** Channels and bots promoted so far, e.g. ["Crypto", "Trading"]. */
  niches?: string[];
  status: TgAdsStatus;
  /** Optional full-size screenshot, opened from the table. */
  screenshot?: { src: string; width: number; height: number };
  /** Date the account was added to this page. */
  addedOn: string;
}

/** One row of the accounts ledger, from the webhook or from the list below. */
export interface TgAdsRow {
  label: string;
  /** Account name from Telegram Ads, shown under the code in the table. */
  name?: string;
  niches?: string[];
  /** Age in days, for sorting and the age dots. */
  ageDays?: number;
  /** Age as the webhook words it, e.g. "2 years 3 months". */
  ageLabel?: string;
  /** "TON", "EUR", "USD" or any other code the webhook sends. */
  currency: string;
  totalSpent?: number;
  balance?: number;
  adsTotal?: number;
  adsActive?: number;
  views?: number;
  cpm?: number;
  status: string;
  /** Link opened by the row's "View" button. */
  viewUrl?: string;
  screenshot?: { src: string; width: number; height: number };
}

export const tgAdsAccounts: TgAdsAccount[] = [];
