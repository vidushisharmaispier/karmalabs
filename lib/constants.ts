/**
 * Site-wide configuration.
 *
 * Everything a non-developer may need to change lives here:
 * contact channels and the payment/checkout links for each service.
 */

export const SITE = {
  name: "Karma Labs",
  domain: "karmalabs.cc",
  url: "https://karmalabs.cc",
  tagline: "Community Intelligence. Digital Growth. Automation.",
  description:
    "From Reddit visibility and community intelligence to Telegram automation, Karma Labs builds smarter systems that help businesses discover opportunities, grow their presence, and automate operations.",
} as const;

/**
 * Direct contact channels.
 * Leave a value empty ("") to hide it from the site. Add the real
 * email address / Telegram handle when they are ready.
 */
export const CONTACT = {
  email: "karmalabsofficial@gmail.com",
  telegram: "KarmaLabsOfficial",
} as const;

/**
 * The Telegram bot that rents out Telegram Ads accounts. The "Rent" button on
 * /tgads/acc-preview opens it with the account code, as /start rent_<code>.
 */
export const TG_ADS_BOT = "KarmaLabsAdsBot";

/**
 * Service routes and payment links.
 *
 * Replace each `payment` placeholder with the real checkout URL when the
 * payment pages are ready. Every "Get started" / payment button on the
 * site reads from this object, so no page needs to be edited.
 *
 * While a link is still a placeholder (starts with "#PAYMENT_LINK"),
 * the buttons fall back to the contact page with the service preselected,
 * so they never lead nowhere.
 */
export const SERVICE_LINKS = {
  redditCommentsReplies: {
    details: "/services/reddit-comments-replies",
    payment: "#PAYMENT_LINK_REDDIT_COMMENTS",
  },
  redditIntelligence: {
    details: "/services/reddit-intelligence",
    payment: "#PAYMENT_LINK_REDDIT_INTELLIGENCE",
  },
  chromeExtensionInstalls: {
    details: "/services/chrome-extension-installs",
    payment: "#PAYMENT_LINK_CHROME_INSTALLS",
  },
  quoraMarketing: {
    details: "/services/quora-marketing",
    payment: "#PAYMENT_LINK_QUORA",
  },
  tgAds: {
    details: "/services/tg-ads",
    payment: "#PAYMENT_LINK_TG_ADS",
  },
  tgWarmup: {
    details: "/services/tg-warmup",
    payment: "#PAYMENT_LINK_TG_WARMUP",
  },
  tgAdsExtension: {
    details: "/services/tg-ads-extension",
    payment: "#PAYMENT_LINK_TG_EXTENSION",
  },
} as const;

export type ServiceKey = keyof typeof SERVICE_LINKS;

export const PAYMENT_PLACEHOLDER_PREFIX = "#PAYMENT_LINK";

export function isPaymentPlaceholder(url: string): boolean {
  return url.trim() === "" || url.startsWith(PAYMENT_PLACEHOLDER_PREFIX);
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
