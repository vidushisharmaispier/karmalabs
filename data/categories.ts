import type { CategoryId } from "./services";

export interface CategoryItem {
  label: string;
  /** Service page that covers this item. */
  slug: string;
}

export interface Category {
  id: CategoryId;
  number: string;
  name: string;
  short: string;
  tagline: string;
  /** Anchor on the /solutions page. */
  anchor: string;
  items: CategoryItem[];
}

export const categories: Category[] = [
  {
    id: "community",
    number: "01",
    name: "Community Marketing",
    short: "Community",
    tagline: "Earn visibility inside the communities where your customers research, compare and decide.",
    anchor: "community",
    items: [
      { label: "Reddit Comments & Posts", slug: "reddit-comments-replies" },
      { label: "Reddit Marketing", slug: "reddit-comments-replies" },
      { label: "Quora Marketing", slug: "quora-marketing" },
      { label: "Chrome Extension Installs", slug: "chrome-extension-installs" },
    ],
  },
  {
    id: "intelligence",
    number: "02",
    name: "Intelligence & Research",
    short: "Intelligence",
    tagline: "Turn public conversations, competitors and channels into decisions you can act on.",
    anchor: "intelligence",
    items: [
      { label: "Reddit Intelligence", slug: "reddit-intelligence" },
      { label: "Subreddit Data Research", slug: "reddit-intelligence" },
      { label: "Competitor Intelligence", slug: "reddit-intelligence" },
      { label: "Telegram Channel Intelligence", slug: "tg-ads-extension" },
      { label: "Keyword Research", slug: "reddit-intelligence" },
    ],
  },
  {
    id: "automation",
    number: "03",
    name: "Automation & Technology",
    short: "Automation",
    tagline: "Software that removes the manual work from Telegram advertising and account operations.",
    anchor: "automation",
    items: [
      { label: "TG-Ads", slug: "tg-ads" },
      { label: "TG-Warmup", slug: "tg-warmup" },
      { label: "TG-Ads Extension", slug: "tg-ads-extension" },
      { label: "Telegram Ads Funding", slug: "tg-ads" },
      { label: "Account Warmup Automation", slug: "tg-warmup" },
      { label: "Channel Analytics", slug: "tg-ads-extension" },
    ],
  },
];

export function getCategory(id: CategoryId): Category {
  const category = categories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

/**
 * Visual identity per pillar, using the logo's colours:
 * Community is red, Intelligence is blue, Automation is yellow.
 * `fill` sets the background and the right text colour for it
 * (white on red and blue, ink on yellow). Class names are written
 * out in full so Tailwind can find them.
 */
export const categoryTheme: Record<
  CategoryId,
  { fill: string; on: string; soft: string; text: string; dot: string; hex: string; softHex: string }
> = {
  community: {
    fill: "bg-red text-white",
    on: "text-white",
    soft: "bg-red-soft",
    text: "text-red-deep",
    dot: "bg-red",
    hex: "#D63D52",
    softHex: "#F8D2D8",
  },
  intelligence: {
    fill: "bg-blue text-white",
    on: "text-white",
    soft: "bg-blue-soft",
    text: "text-blue",
    dot: "bg-blue",
    hex: "#245CA7",
    softHex: "#D3E0F3",
  },
  automation: {
    fill: "bg-yellow text-ink",
    on: "text-ink",
    soft: "bg-yellow-soft",
    text: "text-yellow-deep",
    dot: "bg-yellow",
    hex: "#FFD454",
    softHex: "#FFF0B8",
  },
};

/**
 * Consistent per-service visual theme across cards, detail pages, pricing, navbar, and checkout:
 * - Reddit-related services -> Red
 * - Telegram (TG) services/products -> Blue
 * - All other services (Chrome Extension Installs, Quora Marketing, etc.) -> Yellow
 */
export function getServiceTheme(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("reddit")) return categoryTheme.community;
  if (s.includes("tg")) return categoryTheme.intelligence;
  return categoryTheme.automation;
}
