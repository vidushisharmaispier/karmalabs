import type { ServiceKey } from "@/lib/constants";
import type { IconName } from "@/components/ui/icon";

export type CategoryId = "community" | "intelligence" | "automation";

export type VisualId =
  | "thread"
  | "intel"
  | "extension-store"
  | "qna"
  | "tg-ads"
  | "warmup"
  | "ext-popup";

/** One priced offer. `id` is also used to look up its payment link (lib/payments.ts). */
export interface PricePlan {
  id: string;
  name: string;
  /** e.g. "1,000 installs" */
  quantity?: string;
  /** Price in USD. */
  price: number;
  /** Price with the optional add-on (see Pricing.addon), in USD. */
  addonPrice?: number;
  description?: string;
  features: string[];
}

export interface BulkOrderConfig {
  title: string;
  badge: string;
  description: string;
  discountPercent: number;
  minQuantity: number;
  features: string[];
}

export interface Pricing {
  plans: PricePlan[];
  /** Optional add-on that switches every plan to `addonPrice`. */
  addon?: { label: string; off: string; on: string };
  /** Optional bulk-order card + customizer mode. */
  bulkOrder?: BulkOrderConfig;
  /** Extras that come with every plan. */
  perks?: { title: string; body: string }[];
  /** A short line shown under the plans (delivery time, conditions). */
  note?: string;
}

export interface Service {
  slug: string;
  key: ServiceKey;
  name: string;
  kind: "service" | "product";
  /** Short label used for products, e.g. "Browser extension". */
  productType?: string;
  category: CategoryId;
  icon: IconName;
  visual: VisualId;
  /** Card description. */
  summary: string;
  /** Every capability of the service. */
  capabilities: string[];
  /** The 2–3 capabilities shown on cards. */
  highlights: string[];
  hero: { title: string; text: string };
  overview: { title: string; body: string[] };
  problems: { title: string; body: string }[];
  features: { title: string; body: string; icon: IconName }[];
  steps: { title: string; body: string }[];
  benefits: { title: string; body: string }[];
  demo: { title: string; body: string; points: string[] };
  faqs: { q: string; a: string }[];
  /** Plans and prices. Services without it are priced on request. */
  pricing?: Pricing;
}

const pricingFaq = (scope: string) => ({
  q: "How is pricing set?",
  a: `Pricing depends on ${scope}. We confirm the scope with you before you pay.`,
});

export const services: Service[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "reddit-comments-replies",
    key: "redditCommentsReplies",
    name: "Reddit Comments & Posts",
    kind: "service",
    category: "community",
    icon: "messages",
    visual: "thread",
    summary:
      "Build relevant brand visibility through strategic Reddit participation, contextual comments, and community engagement.",
    capabilities: [
      "Posts for relevant subreddits",
      "Niche and subreddit research",
      "Relevant post discovery",
      "Contextual comments and replies",
      "Brand visibility campaigns",
      "Community engagement",
    ],
    highlights: ["Posts for relevant subreddits", "Contextual comments and replies", "Niche and subreddit research"],
    hero: {
      title: "Join the conversations your customers already trust.",
      text: "We find the Reddit threads where your product genuinely helps, then contribute contextual comments and replies that follow each community’s rules.",
    },
    overview: {
      title: "Participation, not promotion.",
      body: [
        "Reddit users spot advertising instantly. What earns visibility is a useful answer in the right thread at the right time. We research the subreddits where your audience asks questions, find the posts where your expertise is relevant, and write replies that add to the discussion.",
        "Every comment is written for the thread it lives in. Your brand appears where it’s a natural fit and stays out where it isn’t.",
      ],
    },
    problems: [
      {
        title: "Your buyers are on Reddit. You aren’t.",
        body: "People research products in subreddit threads long before they visit your website. Without a presence there, competitors shape the conversation.",
      },
      {
        title: "Promotional posts get removed.",
        body: "Moderators and users remove anything that reads like an ad. Brands that post without understanding a community’s norms lose credibility fast.",
      },
      {
        title: "No one has time to watch threads.",
        body: "Finding relevant discussions across dozens of subreddits every day is slow, manual work that rarely gets prioritised.",
      },
    ],
    features: [
      {
        icon: "search",
        title: "Niche and subreddit research",
        body: "We map the subreddits your audience uses, along with their rules, posting norms and recurring topics.",
      },
      {
        icon: "radar",
        title: "Relevant post discovery",
        body: "Ongoing discovery of threads where your product or expertise answers the question being asked.",
      },
      {
        icon: "reply",
        title: "Contextual comments and replies",
        body: "Replies written for each thread’s context and tone, never copy-pasted brand messaging.",
      },
      {
        icon: "megaphone",
        title: "Brand visibility campaigns",
        body: "Focused campaigns around a launch, a category keyword or a comparison your buyers care about.",
      },
      {
        icon: "users",
        title: "Community engagement",
        body: "Follow-up replies to questions and feedback, so conversations don’t stop at the first comment.",
      },
      {
        icon: "shield",
        title: "Guideline-first by default",
        body: "We follow Reddit’s content policy and each subreddit’s rules. No spam, fake reviews or fabricated endorsements.",
      },
    ],
    steps: [
      { title: "Brief", body: "You share your product, audience, positioning and any topics to avoid." },
      { title: "Map", body: "We identify target subreddits, document their rules and choose the discussions worth joining." },
      { title: "Engage", body: "Comments and replies go live in relevant threads, paced so no community is ever flooded." },
      { title: "Report", body: "You get links to every comment, plus notes on what’s resonating and where to focus next." },
    ],
    benefits: [
      { title: "Visibility where decisions happen", body: "Reach people while they’re comparing options and asking for recommendations." },
      { title: "Credibility that compounds", body: "Helpful answers keep getting found through Reddit and Google search long after they’re posted." },
      { title: "A clearer view of your market", body: "Every thread we work in reveals more about objections, needs and how competitors are perceived." },
    ],
    demo: {
      title: "What a contextual reply looks like",
      body: "Each reply starts from the question being asked. Your brand comes in only where it’s relevant to the answer, and every reply is checked against the subreddit’s rules.",
      points: ["Answers the question first", "Matches the thread’s tone", "Follows subreddit rules"],
    },
    faqs: [
      {
        q: "Is this spam or fake reviews?",
        a: "No. We don’t post fake reviews, fabricated endorsements or spam. Comments are written to be useful in the thread they’re posted in, and they follow each subreddit’s rules and Reddit’s content policy.",
      },
      {
        q: "Which subreddits will you work in?",
        a: "That depends on your audience. Research comes first, and we share the target list with you before any engagement begins.",
      },
      {
        q: "Can I review comments before they go live?",
        a: "Yes. Tell us how hands-on you want to be, and we’ll agree on brand guidelines and an approval step during onboarding.",
      },
      {
        q: "How do you report on the work?",
        a: "You get links to the comments and replies we’ve posted, plus notes on the threads, questions and topics that came up.",
      },
      {
        q: "What’s the difference between posts and comments?",
        a: "Posts are new threads we write for relevant subreddits about your niche, featuring your brand. Comments and replies go on your own posts and in relevant threads where your product fits the discussion.",
      },
    ],
    pricing: {
      plans: [
        {
          id: "posts",
          name: "Reddit posts",
          price: 39,
          description: "Posts written for subreddits related to your niche, featuring your brand.",
          features: ["Niche and subreddit research", "Post written for the subreddit", "Brand featured where it fits"],
        },
        {
          id: "comments",
          name: "Comments and replies",
          price: 49,
          description: "Replies on your posts and contextual comments in relevant threads that mention your product.",
          features: ["Replies on your own posts", "Contextual comments in relevant threads", "Product mentioned where it fits"],
        },
      ],
      bulkOrder: {
        title: "Bulk order?",
        badge: "Get 10% discount",
        description: "Mix Reddit posts and comments & replies in one custom order of 10 or more.",
        discountPercent: 10,
        minQuantity: 10,
        features: [
          "Choose posts, comments & replies, or both",
          "Minimum order of 10 total units",
          "10% discount applied to total amount",
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "reddit-intelligence",
    key: "redditIntelligence",
    name: "Reddit Intelligence",
    kind: "service",
    category: "intelligence",
    icon: "brain",
    visual: "intel",
    summary:
      "Turn subreddit conversations and competitor activity into actionable business intelligence.",
    capabilities: [
      "Subreddit intelligence",
      "Competitor data for your niche",
      "Brand monitoring",
      "Audience overlap",
      "Reddit ads intelligence",
      "Community trend analysis",
    ],
    highlights: ["Subreddit intelligence", "Competitor data for your niche", "Brand monitoring"],
    hero: {
      title: "Hear what your market says when you’re not in the room.",
      text: "We collect and analyse subreddit conversations so you can see the needs, complaints and comparisons that shape buying decisions in your niche.",
    },
    overview: {
      title: "The largest unfiltered focus group online.",
      body: [
        "Every day, people discuss products, switch providers and complain about competitors in public threads. That data is valuable, but it’s scattered across thousands of posts and comments.",
        "We gather the discussions relevant to your niche, organise them by topic and competitor, and turn them into findings your product, marketing and sales teams can act on.",
      ],
    },
    problems: [
      {
        title: "Customer research is slow.",
        body: "Surveys and interviews take weeks, and they only capture what people say when they’re asked directly.",
      },
      {
        title: "Competitor perception is a blind spot.",
        body: "You know your competitors' features, but not what their customers actually think of them.",
      },
      {
        title: "Trends show up late.",
        body: "By the time a shift in your market reaches industry reports, early movers have already acted on it.",
      },
    ],
    features: [
      { icon: "database", title: "Subreddit intelligence", body: "Structured data on the posts, comments and discussions in the subreddits that matter to your niche." },
      { icon: "crosshair", title: "Competitor data for your niche", body: "Your competitors’ mentions, grouped into praise, complaints and reasons people switch." },
      { icon: "messages", title: "Niche-specific discussions", body: "Curated threads where your target customers describe their problems in their own words." },
      { icon: "hash", title: "Keyword and topic insights", body: "The words and topics your audience uses, ready for content, SEO and ad copy." },
      { icon: "trending", title: "Community trend analysis", body: "How topics and sentiment shift over time, so you can spot changes early." },
      { icon: "bell", title: "Brand monitoring", body: "Mentions of your brand across the subreddits that matter, so you can respond early." },
      { icon: "split", title: "Audience overlap", body: "Which subreddits share your audience, so you know where else to show up." },
      { icon: "megaphone", title: "Reddit ads intelligence", body: "How competitors in your niche advertise on Reddit: angles, offers and targeting signals." },
    ],
    steps: [
      { title: "Scope", body: "Define the niche, competitors and questions you want answered." },
      { title: "Collect", body: "We gather relevant posts and comments from the subreddits that matter." },
      { title: "Analyse", body: "Discussions are grouped by topic, competitor and theme, then reviewed for insight." },
      { title: "Deliver", body: "You receive a clear report with findings, examples and recommended next steps." },
    ],
    benefits: [
      { title: "Decisions grounded in real conversations", body: "Base product and positioning choices on what customers actually say." },
      { title: "Sharper messaging", body: "Use your audience’s own language in landing pages, ads and sales calls." },
      { title: "Earlier warning", body: "Notice emerging needs and competitor weaknesses before they become obvious." },
    ],
    demo: {
      title: "From scattered threads to structured findings",
      body: "Raw discussion is grouped into topics, tagged by competitor and summarised, so a month of conversation can be read in minutes.",
      points: ["Topic clusters", "Competitor mentions", "Representative quotes"],
    },
    faqs: [
      {
        q: "What do I receive?",
        a: "A report covering the topics, competitor mentions and trends we found, with links to representative threads. We can adapt the format to how your team works.",
      },
      {
        q: "Is it a one-off report or ongoing?",
        a: "Either. Some teams want a one-time market snapshot; others want regular updates on a niche.",
      },
      {
        q: "Which data do you use?",
        a: "Publicly available Reddit posts and comments from the subreddits relevant to your brief.",
      },
      {
        q: "Can you research competitors only?",
        a: "Yes. Competitor research can be scoped on its own or combined with broader niche research.",
      },
      pricingFaq("the number of subreddits, the time range covered and the depth of analysis"),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "chrome-extension-installs",
    key: "chromeExtensionInstalls",
    name: "Chrome Extension Installs",
    kind: "service",
    category: "community",
    icon: "puzzle",
    visual: "extension-store",
    summary: "Chrome Web Store install plans from 1,000 to 10,000 installs, with or without keyword research.",
    capabilities: [
      "Plans from 1,000 to 10,000 installs",
      "Optional keyword research",
      "User-led installs",
      "Steady daily pacing",
      "Delivery within 14 days",
    ],
    highlights: ["1,000 to 10,000 installs per plan", "With or without keyword research", "Delivery within 14 days"],
    hero: {
      title: "Installs for your Chrome extension, planned around your growth.",
      text: "Choose a plan from 1,000 to 10,000 user-led installs, with or without keyword research. Delivery starts once we confirm your order and receive your complete extension brief, and finishes within 14 days.",
    },
    overview: {
      title: "Traction for your extension.",
      body: [
        "New and growing extensions need early installs to build traction and ranking signals in the Chrome Web Store.",
        "Every plan delivers user-led installs at a steady daily pace. Add keyword research to target the search terms people use to find extensions like yours.",
      ],
    },
    problems: [
      { title: "Buried in search.", body: "Your listing doesn’t rank for the terms people type when they look for a tool like yours." },
      { title: "A slow start.", body: "Without early installs, a new extension struggles to build the traction that store ranking depends on." },
      { title: "Competitors set the bar.", body: "Similar extensions get more visibility, and it’s hard to catch up." },
    ],
    features: [
      { icon: "users", title: "User-led installs", body: "Installs delivered through users, at the volume your plan includes." },
      { icon: "trending", title: "Steady daily pacing", body: "Installs are spread across the delivery window at a consistent daily pace." },
      { icon: "search", title: "Keyword research (optional)", body: "The search terms people use to find extensions like yours, researched and targeted in your campaign." },
      { icon: "list", title: "Plans for every stage", body: "From 1,000 installs for initial traction to 10,000 for a full-scale campaign." },
    ],
    steps: [
      { title: "Choose a plan", body: "Pick your install volume, with or without keyword research." },
      { title: "Send your brief", body: "Share your extension link and the details we ask for in the brief." },
      { title: "We confirm", body: "We review the brief and confirm your order before delivery starts." },
      { title: "Delivery", body: "Installs are delivered at a steady daily pace, within 14 days." },
    ],
    benefits: [
      { title: "Initial traction", body: "Early installs and ranking signals for new or quiet extensions." },
      { title: "Steady growth", body: "Consistent daily pacing across the delivery window." },
      { title: "Store visibility", body: "Pair installs with keyword research to target the searches that matter." },
    ],
    demo: {
      title: "Keyword research, mapped to your listing",
      body: "With keyword research, we look at the search terms, competing listings and audience behind your category, so your campaign targets the searches that matter.",
      points: ["Keyword opportunities", "Competitor listings", "Audience segments"],
    },
    faqs: [
      {
        q: "What’s the difference between the two prices?",
        a: "The higher price includes keyword research: we research the search terms people use to find extensions like yours and target them in your campaign.",
      },
      {
        q: "How long does delivery take?",
        a: "Up to 14 days, starting after we confirm your order and receive your complete extension brief.",
      },
      {
        q: "How are installs delivered?",
        a: "Installs are user-led and delivered at a steady daily pace across the delivery window.",
      },
      {
        q: "What do you need from me?",
        a: "A complete extension brief: your Chrome Web Store link and the details we ask for when you order.",
      },
      {
        q: "Which plan should I choose?",
        a: "Starter suits a new extension that needs initial traction. Growth, Advance and Pro add volume for steadier growth, more store visibility and a full-scale campaign.",
      },
    ],
    pricing: {
      addon: { label: "Keyword research", off: "Without keyword research", on: "With keyword research" },
      plans: [
        {
          id: "starter",
          name: "Starter",
          quantity: "1,000 installs",
          price: 149,
          addonPrice: 299,
          features: ["Initial traction and ranking signals", "User-led installs", "Delivery within 14 days"],
        },
        {
          id: "growth",
          name: "Growth",
          quantity: "3,000 installs",
          price: 249,
          addonPrice: 449,
          features: ["Steady daily pacing for growth", "Consistent velocity", "Delivery within 14 days"],
        },
        {
          id: "advance",
          name: "Advance",
          quantity: "5,000 installs",
          price: 399,
          addonPrice: 549,
          features: ["Accelerated store visibility", "Keyword targeting ready", "Delivery within 14 days"],
        },
        {
          id: "pro",
          name: "Pro",
          quantity: "10,000 installs",
          price: 499,
          addonPrice: 999,
          features: ["High-volume delivery and maximum reach", "Full-scale campaign", "Delivery within 14 days"],
        },
      ],
      note: "Delivery within 14 days, after we confirm your order and receive your complete extension brief.",
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "quora-marketing",
    key: "quoraMarketing",
    name: "Quora Marketing",
    kind: "service",
    category: "community",
    icon: "help",
    visual: "qna",
    summary: "Build brand authority and visibility by participating in relevant Quora discussions.",
    capabilities: [
      "AI and LLM citations",
      "Commercial question mining",
      "Answer marketing",
      "Brand positioning",
      "Incognito-checked report",
    ],
    highlights: ["AI and LLM citations", "Commercial question mining", "Incognito-checked report"],
    hero: {
      title: "Become the answer people find on Quora.",
      text: "We research high-intent questions in your niche and publish expert answers that build authority for your brand, both on Quora and in the search results that surface it.",
    },
    overview: {
      title: "Questions are buying signals.",
      body: [
        "People ask Quora which tool to use, which provider to trust and how to solve specific problems. Many of those questions rank in Google for years.",
        "We find the questions that matter to your business, write answers that are genuinely useful, and position your brand as a credible expert rather than an advertiser.",
      ],
    },
    problems: [
      { title: "Competitors own the answers.", body: "When prospects search your category, they find answers recommending someone else." },
      { title: "Promotional answers get ignored.", body: "Answers that read like ads get collapsed, downvoted or reported." },
      { title: "No consistent presence.", body: "An occasional answer from a founder’s account doesn’t add up to lasting visibility." },
    ],
    features: [
      { icon: "brain", title: "AI and LLM citations", body: "Answers written to be picked up and cited by AI search and large language models." },
      { icon: "help", title: "Commercial question mining", body: "Questions with buying intent in your category: which tool, which provider, which option is best." },
      { icon: "pen", title: "Answer marketing", body: "Well-researched answers that solve the question first and mention your brand where it fits." },
      { icon: "badge", title: "Brand positioning", body: "Consistent profiles and answers that present your brand as an authority." },
      { icon: "crosshair", title: "Competitor analysis", body: "Where competitors appear on Quora, and which questions they haven’t answered well." },
      { icon: "eye", title: "Incognito-checked report", body: "Every answer in your report is checked in an incognito browser, so you see exactly what the public sees." },
    ],
    steps: [
      { title: "Research", body: "We rank questions in your niche by relevance, intent and visibility." },
      { title: "Position", body: "We define your brand angle, profile setup and the expertise you’ll be known for." },
      { title: "Publish", body: "Answers go live on a steady schedule across the questions we’ve prioritised." },
      { title: "Review", body: "We track which answers are being read and refine the question list." },
    ],
    benefits: [
      { title: "Visibility that lasts", body: "Good answers keep getting read for years, not days." },
      { title: "Trust before the first visit", body: "Being the helpful expert in your category builds credibility before a prospect reaches your site." },
      { title: "Search reach", body: "Quora answers often appear in Google results for high-intent questions." },
    ],
    demo: {
      title: "Answer first, brand second",
      body: "Every answer is structured to solve the reader’s problem. Your brand appears as part of a credible recommendation, not a pitch.",
      points: ["Intent-led question selection", "Expert answer structure", "Natural brand mentions"],
    },
    faqs: [
      {
        q: "Do you post promotional answers?",
        a: "No. Answers are written to be useful first. Brand mentions appear only where they’re relevant to the question.",
      },
      {
        q: "Can you use our existing Quora profiles?",
        a: "Yes. We can review and improve existing profiles, or help you set up new ones.",
      },
      {
        q: "Who writes the answers?",
        a: "Our team researches and writes each answer based on your expertise and positioning, and we can bring in your input on technical topics.",
      },
      {
        q: "How do we track results?",
        a: "You get a report with every question answered and a link to each answer, checked in an incognito browser so you see what the public sees.",
      },
      {
        q: "What are AI and LLM citations?",
        a: "AI search tools and large language models draw on Quora answers. We write answers so they’re clear and specific enough to be cited when people ask those tools about your category.",
      },
      pricingFaq("the number of answers, profiles and topics involved"),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "tg-ads",
    key: "tgAds",
    name: "TG-Ads",
    kind: "product",
    productType: "Telegram Ads accounts",
    category: "automation",
    icon: "wallet",
    visual: "tg-ads",
    summary:
      "Rent ready-to-use TG Ads accounts, add funds and launch campaigns quickly, with fully automated purchases and top-ups.",
    capabilities: [
      "Ready-to-use ads accounts",
      "Automated purchases and top-ups",
      "Managed ads service",
      "Crypto payments (GRAM, USDT)",
    ],
    highlights: ["Ready-to-use ads accounts", "Automated purchases and top-ups", "Crypto payments (GRAM, USDT)"],
    hero: {
      title: "Your one-stop solution for TG Ads.",
      text: "Rent ready-to-use TG Ads accounts, add funds and launch campaigns quickly, with fully automated purchases and top-ups.",
    },
    overview: {
      title: "From account to live campaign, fast.",
      body: [
        "Getting started with Telegram Ads usually means waiting on account setup, chasing top-ups and confirming payments by hand.",
        "TG-Ads gives you a fresh account with direct admin access on the TG Ads portal, automated purchases and top-ups, and crypto payments. If you want help running it, the managed service covers setup, campaign assistance and ad approval support.",
      ],
    },
    problems: [
      { title: "Slow account setup.", body: "Waiting on a new advertising account delays every campaign launch." },
      { title: "Manual top-ups stall campaigns.", body: "Ads pause while someone confirms a payment and adds budget by hand." },
      { title: "Ad approval is unpredictable.", body: "Campaigns get held up when ads don’t pass review the first time." },
    ],
    features: [
      { icon: "user-plus", title: "Ready-to-use ads accounts", body: "Fresh TG Ads accounts with direct admin access on the TG Ads portal." },
      { icon: "coins", title: "Automated purchases and top-ups", body: "Rent accounts and add funds automatically, with fast processing." },
      { icon: "badge", title: "Managed ads service", body: "Account setup, campaign assistance and ad approval support." },
      { icon: "wallet", title: "Easy crypto payments", body: "Pay with GRAM or USDT." },
      { icon: "receipt", title: "20 GRAM welcome bonus", body: "0% service fees on your first 20 GRAM top-up." },
    ],
    steps: [
      { title: "Choose", body: "Pick a ready-to-use account or the managed ads service." },
      { title: "Pay", body: "Pay in crypto (GRAM or USDT)." },
      { title: "Get access", body: "Receive direct admin access on the TG Ads portal." },
      { title: "Top up and launch", body: "Add funds automatically and launch your campaigns." },
    ],
    benefits: [
      { title: "Launch quickly", body: "Start from a ready-to-use account instead of waiting on setup." },
      { title: "Campaigns keep running", body: "Automated top-ups keep budgets funded with fast processing." },
      { title: "Help when you need it", body: "The managed service adds setup, campaign assistance and ad approval support." },
    ],
    demo: {
      title: "Payment in, budget topped up",
      body: "Each step of the top-up workflow is visible, so you always know where a payment is and which account it funded.",
      points: ["Payment confirmation", "Automatic top-up", "Full history"],
    },
    faqs: [
      {
        q: "What do I get with a ready-to-use account?",
        a: "A fresh TG Ads account with direct admin access on the TG Ads portal, for $45.",
      },
      {
        q: "What does the managed ads service include?",
        a: "Account setup, campaign assistance and ad approval support for $99, with an approval guarantee subject to our service terms.",
      },
      {
        q: "How do I pay?",
        a: "With crypto: GRAM or USDT. Purchases and top-ups are processed automatically.",
      },
      {
        q: "What is the welcome bonus?",
        a: "Your first 20 GRAM top-up has 0% service fees.",
      },
      {
        q: "Can I see it before I commit?",
        a: "Yes. Contact us and we’ll walk you through how it works.",
      },
    ],
    pricing: {
      plans: [
        {
          id: "account",
          name: "Ready-to-use ads account",
          price: 45,
          description: "A fresh TG Ads account with direct admin access on the TG Ads portal.",
          features: ["Direct admin access", "Automated top-ups", "Pay with GRAM or USDT"],
        },
        {
          id: "managed",
          name: "Managed ads service",
          price: 99,
          description: "Account setup, campaign assistance and ad approval support.",
          features: ["Account setup", "Campaign assistance", "Ad approval support, with an approval guarantee subject to our service terms"],
        },
      ],
      perks: [
        { title: "20 GRAM welcome bonus", body: "0% service fees on your first 20 GRAM top-up." },
        { title: "Automated purchases and top-ups", body: "Rent accounts and add funds automatically, with fast processing." },
        { title: "Easy crypto payments", body: "Pay with GRAM or USDT." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "tg-warmup",
    key: "tgWarmup",
    name: "TG-Warmup",
    kind: "product",
    productType: "Account operations",
    category: "automation",
    icon: "flame",
    visual: "warmup",
    summary: "A Telegram account warmup solution designed to streamline bulk account preparation.",
    capabilities: [
      "Bulk account warmup",
      "Account management",
      "Automated workflows",
      "Centralized operations",
    ],
    highlights: ["Bulk account warmup", "Automated workflows", "Centralized operations"],
    hero: {
      title: "Prepare Telegram accounts at scale, from one place.",
      text: "TG-Warmup automates account warmup and brings every account into a single dashboard, so preparing accounts in bulk stops being a manual chore.",
    },
    overview: {
      title: "Account preparation, organised.",
      body: [
        "Teams that work with many Telegram accounts spend hours repeating the same preparation routines across devices and spreadsheets.",
        "TG-Warmup runs those routines as automated workflows and keeps every account’s status in one place, so you can prepare accounts in bulk and see exactly where each one stands.",
      ],
    },
    problems: [
      { title: "Warmup is repetitive.", body: "The same routine, repeated account by account, eats hours every week." },
      { title: "Status is scattered.", body: "It’s hard to know which accounts are ready, in progress or need attention." },
      { title: "Manual work doesn’t scale.", body: "What works for ten accounts breaks down at a hundred." },
    ],
    features: [
      { icon: "flame", title: "Bulk account warmup", body: "Run warmup routines across many accounts at once." },
      { icon: "list", title: "Account management", body: "Organise accounts by status, group and notes." },
      { icon: "workflow", title: "Automated workflows", body: "Configure a routine once and let it run on schedule." },
      { icon: "dashboard", title: "Centralized operations", body: "Every account, routine and status in a single dashboard." },
    ],
    steps: [
      { title: "Add", body: "Bring your accounts into TG-Warmup." },
      { title: "Configure", body: "Choose the warmup routine and schedule for each group." },
      { title: "Run", body: "Workflows run automatically while you monitor progress." },
      { title: "Deploy", body: "Accounts that complete warmup are marked ready to use." },
    ],
    benefits: [
      { title: "Hours saved every week", body: "Automation replaces repetitive manual routines." },
      { title: "Clear status at a glance", body: "Know exactly which accounts are ready." },
      { title: "Room to grow", body: "Manage more accounts without adding headcount." },
    ],
    demo: {
      title: "Every account, one dashboard",
      body: "Track warmup progress, group accounts and spot anything that needs attention.",
      points: ["Progress by account", "Group-level controls", "Ready-state tracking"],
    },
    faqs: [
      {
        q: "Who is TG-Warmup for?",
        a: "Teams that manage multiple Telegram accounts for marketing, community or support operations.",
      },
      {
        q: "How many accounts can I manage?",
        a: "TG-Warmup is built for bulk operations. Tell us your volume and we’ll confirm the right setup.",
      },
      {
        q: "Can I customise warmup routines?",
        a: "Yes. Routines are configured by account group, and we’ll help you set them up during onboarding.",
      },
      {
        q: "Can I see it before I commit?",
        a: "Yes. Contact us and we’ll walk you through the dashboard.",
      },
      pricingFaq("the number of accounts and your setup"),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "tg-ads-extension",
    key: "tgAdsExtension",
    name: "TG-Ads Extension",
    kind: "product",
    productType: "Browser extension",
    category: "automation",
    icon: "puzzle",
    visual: "ext-popup",
    summary:
      "A powerful browser extension for Telegram channel discovery, data extraction, advertising workflows, and monitoring.",
    capabilities: [
      "Deep Telegram channel search",
      "Bulk channel extraction",
      "Username extraction",
      "Bulk channel management",
      "Split ads",
      "Alert and notification system",
    ],
    highlights: ["Deep Telegram channel search", "Bulk channel extraction", "Alert and notification system"],
    hero: {
      title: "Find, organise and monitor Telegram channels from your browser.",
      text: "TG-Ads Extension brings channel discovery, bulk extraction and ad workflow tools into your browser, so you can plan Telegram Ads campaigns faster.",
    },
    overview: {
      title: "Channel research is the bottleneck.",
      body: [
        "Good Telegram Ads campaigns start with the right channels. Finding them, collecting their details and keeping lists organised usually means hours of manual searching and copying.",
        "TG-Ads Extension does that work in your browser: search deeply, extract channels and usernames in bulk, manage lists, split ads across channels and get alerted when something changes.",
      ],
    },
    problems: [
      { title: "Finding channels takes hours.", body: "Manual search surfaces only a fraction of the relevant channels in a niche." },
      { title: "Copying data is tedious.", body: "Collecting channel names and usernames one by one is slow and error-prone." },
      { title: "Campaigns are hard to monitor.", body: "Without alerts, problems go unnoticed until results drop." },
    ],
    features: [
      { icon: "search", title: "Deep Telegram channel search", body: "Discover channels in your niche beyond what basic search shows." },
      { icon: "download", title: "Bulk channel extraction", body: "Extract channel lists in bulk for targeting and research." },
      { icon: "at", title: "Username extraction", body: "Collect channel usernames quickly for your targeting lists." },
      { icon: "folders", title: "Bulk channel management", body: "Organise, tag and update large channel lists." },
      { icon: "split", title: "Split ads", body: "Distribute an ad across multiple channels in one workflow." },
      { icon: "bell", title: "Alert and notification system", body: "Get notified about changes that need your attention." },
    ],
    steps: [
      { title: "Install", body: "Add the extension to your browser." },
      { title: "Search", body: "Find relevant channels with deep search." },
      { title: "Extract", body: "Pull channels and usernames into managed lists." },
      { title: "Launch and monitor", body: "Split ads across channels and stay on top of alerts." },
    ],
    benefits: [
      { title: "Faster campaign setup", body: "Go from niche idea to targeting list in a fraction of the time." },
      { title: "Better targeting", body: "Deep search surfaces channels you’d otherwise miss." },
      { title: "Fewer surprises", body: "Alerts keep you informed while campaigns run." },
    ],
    demo: {
      title: "Channel research, inside your browser",
      body: "Search, select and extract channels without leaving the page you’re working on.",
      points: ["Deep search", "Bulk extraction", "Alerts"],
    },
    faqs: [
      {
        q: "Who is the extension for?",
        a: "Advertisers, agencies and media buyers who plan and run Telegram Ads campaigns.",
      },
      {
        q: "What can I extract?",
        a: "Channel lists and usernames from your searches, ready for targeting and research.",
      },
      {
        q: "What are split ads?",
        a: "Split ads let you distribute an ad across multiple channels in a single workflow instead of setting each one up separately.",
      },
      {
        q: "Can I see it before I commit?",
        a: "Yes. Contact us and we’ll walk you through the extension.",
      },
      pricingFaq("your plan and usage"),
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getServicesByCategory(category: CategoryId): Service[] {
  return services.filter((s) => s.category === category);
}

export const marketingServices = services.filter((s) => s.kind === "service");
export const productServices = services.filter((s) => s.kind === "product");

export function getRelatedServices(service: Service, count = 3): Service[] {
  const sameCategory = services.filter(
    (s) => s.slug !== service.slug && s.category === service.category,
  );
  const others = services.filter(
    (s) => s.slug !== service.slug && s.category !== service.category,
  );
  return [...sameCategory, ...others].slice(0, count);
}
