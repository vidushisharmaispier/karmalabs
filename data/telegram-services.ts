/**
 * Telegram Services (/telegram-services): the niches, services and order
 * statuses. Edit freely: the order form, the status page, the admin page and
 * the Telegram notification all read from here.
 *
 * Keep the `id` values as they are once orders exist: they are saved with
 * each order. Labels and descriptions can change any time.
 */

/** The headings the niche tiles are grouped under on the order form. */
export const TS_NICHE_GROUPS = [
  { id: "gambling", label: "Gambling" },
  { id: "health", label: "Peptides & health" },
  { id: "finance", label: "Crypto & finance" },
  { id: "more", label: "More niches" },
] as const;

export const TS_NICHES = [
  // Gambling
  { id: "casino", group: "gambling", label: "Casino", hint: "Online casino and slots" },
  { id: "betting", group: "gambling", label: "Betting", hint: "Sportsbooks and tipsters" },
  { id: "poker", group: "gambling", label: "Poker", hint: "Poker rooms, tournaments, training" },
  { id: "sweepstakes", group: "gambling", label: "Sweepstakes casino", hint: "Sweepstakes and social casinos" },
  { id: "esports-betting", group: "gambling", label: "Esports betting", hint: "CS2, Dota 2, LoL and more" },
  { id: "fantasy-sports", group: "gambling", label: "Fantasy sports", hint: "Daily fantasy and pick'em" },
  { id: "lottery", group: "gambling", label: "Lottery", hint: "Lotteries, raffles, number games" },
  // Peptides & health
  { id: "peptides", group: "health", label: "Peptides", hint: "Research peptides and suppliers" },
  { id: "glp1-weight-loss", group: "health", label: "GLP-1 & weight loss", hint: "GLP-1 clinics and weight-loss programs" },
  { id: "nootropics", group: "health", label: "Nootropics", hint: "Focus, memory and brain supplements" },
  { id: "supplements", group: "health", label: "Supplements & nutra", hint: "Nutra offers, vitamins, sports nutrition" },
  { id: "longevity", group: "health", label: "Longevity & biohacking", hint: "Anti-aging and wellness" },
  // Crypto & finance
  { id: "crypto", group: "finance", label: "Crypto", hint: "Tokens, exchanges, wallets, Web3" },
  { id: "finance", group: "finance", label: "Finance", hint: "Fintech, loans, investing" },
  { id: "forex", group: "finance", label: "Forex & trading", hint: "Brokers, signals, prop firms" },
  // More
  { id: "gaming", group: "more", label: "Gaming", hint: "Games, game stores, esports" },
  { id: "other", group: "more", label: "Other", hint: "Tell us your niche" },
] as const;

export type TsNicheId = (typeof TS_NICHES)[number]["id"];
export const OTHER_TS_NICHE: TsNicheId = "other";

export const TS_SERVICES = [
  {
    id: "ads-approval-bot",
    name: "Ads Approval Bot",
    short: "A Telegram bot built for your ads",
    description: "We create a Telegram bot for your advertising, set up to go through Telegram Ads review in your niche.",
    asks: ["What your ads promote", "The bot name you'd like, if you have one"],
  },
  {
    id: "channel-approval",
    name: "Channel Approval",
    short: "Your channel, approved for your niche",
    description: "We get your Telegram channel approved for advertising in the niche you picked.",
    asks: ["Your channel link", "What the channel posts"],
  },
] as const;

export type TsServiceId = (typeof TS_SERVICES)[number]["id"];

/** Order statuses, in the order an order moves through them. */
export const TS_STATUSES = [
  {
    id: "new",
    label: "Received",
    customer: "We have your order. Our team will message you to confirm the details and the price.",
  },
  {
    id: "in_review",
    label: "In review",
    customer: "We're checking your niche and details before we start.",
  },
  {
    id: "in_progress",
    label: "In progress",
    customer: "Work on your order has started. We'll message you if we need anything.",
  },
  {
    id: "completed",
    label: "Completed",
    customer: "Your order is done. Message us on Telegram if you have questions.",
  },
  {
    id: "cancelled",
    label: "Cancelled",
    customer: "This order was cancelled. Message us on Telegram if that's unexpected.",
  },
] as const;

export type TsStatusId = (typeof TS_STATUSES)[number]["id"];

export function tsNiche(id: string) {
  return TS_NICHES.find((n) => n.id === id);
}

export function tsService(id: string) {
  return TS_SERVICES.find((s) => s.id === id);
}

export function tsStatus(id: string) {
  return TS_STATUSES.find((s) => s.id === id) ?? TS_STATUSES[0];
}

/** "Casino", or "Other: Nutra" when the customer typed their own niche. */
export function tsNicheLabel(id: string, other?: string | null): string {
  if (id === OTHER_TS_NICHE) return other?.trim() ? `Other: ${other.trim()}` : "Other";
  return tsNiche(id)?.label ?? id;
}
