import { SERVICE_LINKS } from "@/lib/constants";

export type NavItem =
  | { label: string; href: string; menu?: undefined }
  | { label: string; href: string; menu: "solutions" | "products" };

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
    { label: "Reddit Comments & Replies", href: SERVICE_LINKS.redditCommentsReplies.details },
    { label: "Reddit Intelligence", href: SERVICE_LINKS.redditIntelligence.details },
    { label: "Chrome Extension Installs", href: SERVICE_LINKS.chromeExtensionInstalls.details },
    { label: "Quora Marketing", href: SERVICE_LINKS.quoraMarketing.details },
    { label: "All solutions", href: "/solutions" },
  ],
  products: [
    { label: "TG-Ads", href: SERVICE_LINKS.tgAds.details },
    { label: "TG-Warmup", href: SERVICE_LINKS.tgWarmup.details },
    { label: "TG-Ads Extension", href: SERVICE_LINKS.tgAdsExtension.details },
    { label: "All products", href: "/products" },
  ],
  company: [
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};
