/**
 * Payment links for every priced plan.
 *
 * Each "Make a payment" button on the site reads its link from here, using
 * the key "<service slug>/<plan id>" (plus "+addon" for the price with the
 * add-on, e.g. Chrome installs with keyword research).
 *
 * To turn on online payment for a plan, replace its placeholder with the
 * real checkout URL (a card or crypto checkout page, a Telegram bot link…).
 * External URLs open in a new tab.
 *
 * While a link is still a placeholder (starts with "#PAYMENT_LINK"), the
 * button opens a short "online payment is coming soon" message with a link
 * to the contact page, so it never leads nowhere.
 */
export const PAYMENT_LINKS: Record<string, string> = {
  // Chrome Extension Installs
  "chrome-extension-installs/starter": "#PAYMENT_LINK_CHROME_STARTER",
  "chrome-extension-installs/starter+addon": "#PAYMENT_LINK_CHROME_STARTER_KEYWORDS",
  "chrome-extension-installs/growth": "#PAYMENT_LINK_CHROME_GROWTH",
  "chrome-extension-installs/growth+addon": "#PAYMENT_LINK_CHROME_GROWTH_KEYWORDS",
  "chrome-extension-installs/advance": "#PAYMENT_LINK_CHROME_ADVANCE",
  "chrome-extension-installs/advance+addon": "#PAYMENT_LINK_CHROME_ADVANCE_KEYWORDS",
  "chrome-extension-installs/pro": "#PAYMENT_LINK_CHROME_PRO",
  "chrome-extension-installs/pro+addon": "#PAYMENT_LINK_CHROME_PRO_KEYWORDS",

  // Reddit Comments & Replies
  "reddit-comments-replies/posts": "#PAYMENT_LINK_REDDIT_POSTS",
  "reddit-comments-replies/comments": "#PAYMENT_LINK_REDDIT_COMMENTS",

  // TG-Ads
  "tg-ads/account": "#PAYMENT_LINK_TG_ADS_ACCOUNT",
  "tg-ads/managed": "#PAYMENT_LINK_TG_ADS_MANAGED",
};

export function paymentKey(serviceSlug: string, planId: string, withAddon = false): string {
  return `${serviceSlug}/${planId}${withAddon ? "+addon" : ""}`;
}

/** Lowest plan price for a service, for "From $X" labels. */
export function startingPrice(pricing?: { plans: { price: number }[] }): number | undefined {
  if (!pricing || pricing.plans.length === 0) return undefined;
  return Math.min(...pricing.plans.map((p) => p.price));
}

export function formatPrice(usd: number): string {
  return `$${usd.toLocaleString("en-US")}`;
}
