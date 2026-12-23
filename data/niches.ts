/**
 * Niches visitors can pick on the contact form, per service.
 *
 * The list shown depends on the service chosen. "Other" is always added
 * last and asks the visitor to type their niche. Edit the lists freely: the
 * form and the email both read from here.
 */

export const OTHER_NICHE = "Other";

const COMMUNITY = [
  "SaaS & software",
  "E-commerce & DTC",
  "Crypto & Web3",
  "Finance & fintech",
  "Health & wellness",
  "Beauty & skincare",
  "Gaming",
  "Tech & gadgets",
  "Education & courses",
  "Travel & hospitality",
  "Food & drink",
  "Agencies & B2B services",
];

const EXTENSIONS = [
  "Productivity",
  "AI tools",
  "Shopping & coupons",
  "Developer tools",
  "Social media tools",
  "Privacy & security",
  "Crypto wallets & Web3",
  "Education",
  "Entertainment",
];

const TELEGRAM = [
  "Crypto & Web3",
  "Trading & signals",
  "iGaming",
  "Apps & bots",
  "E-commerce",
  "News & media",
  "Education & courses",
  "Communities & groups",
];

const NICHES_BY_SERVICE: Record<string, string[]> = {
  "reddit-comments-replies": COMMUNITY,
  "reddit-intelligence": COMMUNITY,
  "quora-marketing": COMMUNITY,
  "chrome-extension-installs": EXTENSIONS,
  "tg-ads": TELEGRAM,
  "tg-warmup": TELEGRAM,
  "tg-ads-extension": TELEGRAM,
  "not-sure": COMMUNITY,
};

/** Niche options for a service, with "Other" last. Empty when no service is chosen. */
export function getNiches(serviceSlug: string): string[] {
  const list = NICHES_BY_SERVICE[serviceSlug];
  return list ? [...list, OTHER_NICHE] : [];
}
