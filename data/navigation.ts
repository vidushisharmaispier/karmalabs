import { SERVICE_LINKS } from "@/lib/constants";

export type NavItem =
  | { label: string; href: string; menu?: undefined }
  | { label: string; href: string; menu: "solutions" | "products" };

/**
 * While true, the site shows only the Reddit pages: the menu and footer
 * link to /reddit and /reddit/acc-preview, and the home page sends visitors
 * to /reddit. The other pages still exist; set this to false to bring the
 * full menu back.
 */
export const REDDIT_ONLY = true;

/** The chat widget in the bottom-right corner. Messages go to the Telegram bot. */
export const SHOW_CHAT_WIDGET = true;

export const redditNav: { label: string; href: string }[] = [
  { label: "Reddit marketing", href: "/reddit" },
  { label: "How to order", href: "/reddit#how-to-order" },
  { label: "Pricing", href: "/reddit#pricing" },
  { label: "Our accounts", href: "/reddit/acc-preview" },
];

/** Telegram pages in the menu and footer. */
export const telegramNav: { label: string; href: string }[] = [{ label: "Telegram services", href: "/telegram-services" }];

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/solutions", menu: "solutions" },
  { label: "Products", href: "/products", menu: "products" },
  { label: "Intelligence", href: "/solutions#intelligence" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export const footerNav = {
  solutions: [
    { label: "Reddit Comments & Posts", href: SERVICE_LINKS.redditCommentsReplies.details },
    { label: "Reddit Intelligence", href: SERVICE_LINKS.redditIntelligence.details },
    { label: "Chrome Extension Installs", href: SERVICE_LINKS.chromeExtensionInstalls.details },
    { label: "Quora Marketing", href: SERVICE_LINKS.quoraMarketing.details },
    { label: "All solutions", href: "/solutions" },
  ],
  products: [
    { label: "TG-Ads", href: SERVICE_LINKS.tgAds.details },
    { label: "TG-Warmup", href: SERVICE_LINKS.tgWarmup.details },
    { label: "TG-Ads Extension", href: SERVICE_LINKS.tgAdsExtension.details },
    { label: "Telegram services", href: "/telegram-services" },
    { label: "All products", href: "/products" },
  ],
  company: [
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};
