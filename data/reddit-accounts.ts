/**
 * Reddit accounts shown on the hidden /reddit/acc-preview page.
 *
 * To add an account: save a cropped profile screenshot in
 * public/reddit-accounts/ (with the username blurred, if names are hidden)
 * and add an entry below with its width and height in pixels, and the date
 * you added it (addedOn, "YYYY-MM-DD"). The page shows the newest additions
 * first, labels each card "Added today", "Added 2 days ago" and so on, and
 * the "Added" filter groups accounts by that date.
 */

/**
 * Usernames are blurred in the screenshots and not shown on the page.
 * Set to true to show each username and a "View on Reddit" link instead
 * (use unblurred screenshots then).
 */
export const SHOW_USERNAMES = false;
export interface RedditAccount {
  username: string;
  /** Display name, if different from the username. */
  displayName?: string;
  /** Reddit age in whole years, e.g. 11 → "11+ Year Old". */
  ageYears: number;
  karma: number;
  contributions: number;
  /** Number of communities the account is active in. */
  activeIn?: number;
  achievements: string[];
  /** The "+6 more" count on the profile, if any. */
  moreAchievements?: number;
  trophies: string[];
  /** Communities seen on the profile. */
  subreddits: string[];
  screenshot: { src: string; width: number; height: number };
  /** Date the account was added to this page, "YYYY-MM-DD". */
  addedOn: string;
}

export const redditAccounts: RedditAccount[] = [
  {
    username: "CrispyLeaf",
    ageYears: 11,
    karma: 45,
    contributions: 36,
    activeIn: 15,
    achievements: ["Elder", "Joined Reddit", "Secured Account"],
    trophies: ["11-Year Club", "Verified Email"],
    subreddits: ["r/LifeProTips", "r/Teachers"],
    screenshot: { src: "/reddit-accounts/account-11y.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "FaludaLover",
    displayName: "Captain Massive Batty",
    ageYears: 7,
    karma: 41,
    contributions: 7,
    achievements: ["Newcomer", "Detective Doggo", "Feed Finder"],
    moreAchievements: 6,
    trophies: ["Seven-Year Club", "Verified Email"],
    subreddits: ["r/AskReddit", "r/Scams"],
    screenshot: { src: "/reddit-accounts/account-7y.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "elizaamer",
    ageYears: 6,
    karma: 50,
    contributions: 25,
    activeIn: 3,
    achievements: ["Elder", "Joined Reddit"],
    trophies: [],
    subreddits: ["r/AmItheAsshole"],
    screenshot: { src: "/reddit-accounts/account-6y.webp", width: 1070, height: 540 },
    addedOn: "2026-12-23",
  },
  {
    username: "Cravask",
    ageYears: 5,
    karma: 48,
    contributions: 20,
    activeIn: 2,
    achievements: ["Elder", "Joined Reddit", "Secured Account"],
    trophies: ["Five-Year Club", "Verified Email"],
    subreddits: ["r/classicwow", "r/runescape"],
    screenshot: { src: "/reddit-accounts/account-5y.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "facaroni10",
    ageYears: 6,
    karma: 46,
    contributions: 29,
    activeIn: 10,
    achievements: ["Elder", "Joined Reddit", "Secured Account"],
    trophies: ["Six-Year Club", "Verified Email"],
    subreddits: ["r/ARK", "r/TitaniaDivision"],
    screenshot: { src: "/reddit-accounts/account-6y-b.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "Ecstatic-Lemon",
    ageYears: 6,
    karma: 43,
    contributions: 19,
    activeIn: 11,
    achievements: ["Newcomer", "Banana Beginner", "Banana Baby"],
    moreAchievements: 4,
    trophies: ["Six-Year Club", "Verified Email", "Place ’22"],
    subreddits: ["r/LifeProTips", "r/ChatGPT"],
    screenshot: { src: "/reddit-accounts/account-6y-c.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "dprsd18",
    ageYears: 6,
    karma: 42,
    contributions: 8,
    activeIn: 4,
    achievements: ["Elder", "Joined Reddit", "Secured Account"],
    trophies: ["Six-Year Club", "Verified Email"],
    subreddits: ["r/HistoryMemes", "r/kosovo"],
    screenshot: { src: "/reddit-accounts/account-6y-d.webp", width: 1065, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "Dicktron3030",
    ageYears: 6,
    karma: 41,
    contributions: 10,
    achievements: ["Newcomer", "Banana Aficionado", "10-Day Streak"],
    moreAchievements: 10,
    trophies: ["Six-Year Club", "Verified Email"],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-6y-e.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "DaisyDukes7889",
    ageYears: 5,
    karma: 48,
    contributions: 14,
    activeIn: 5,
    achievements: ["Hometown Hero", "Newcomer", "Banana Enthusiast"],
    moreAchievements: 7,
    trophies: ["Five-Year Club", "Verified Email"],
    subreddits: ["r/offmychest"],
    screenshot: { src: "/reddit-accounts/account-5y-b.webp", width: 1060, height: 520 },
    addedOn: "2026-12-23",
  },
  {
    username: "s7k_28",
    ageYears: 8,
    karma: 28,
    contributions: 3,
    activeIn: 2,
    achievements: ["Elder", "Joined Reddit"],
    trophies: [],
    subreddits: ["r/ItemShop"],
    screenshot: { src: "/reddit-accounts/account-8y.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "flabbergaster317",
    ageYears: 1,
    karma: 36,
    contributions: 38,
    activeIn: 0,
    achievements: ["New Share", "Nice Post", "Banana Enthusiast"],
    moreAchievements: 7,
    trophies: ["One-Year Club"],
    subreddits: ["r/Nicotinepoucher", "r/Delhi_teens"],
    screenshot: { src: "/reddit-accounts/account-1y.webp", width: 1272, height: 632 },
    addedOn: "2026-12-23",
  },
  {
    username: "HAllwood3",
    ageYears: 6,
    karma: 26,
    contributions: 7,
    activeIn: 4,
    achievements: ["Banana Aficionado", "Banana Enthusiast", "Banana Beginner"],
    moreAchievements: 8,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-6y-f.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "hindsight_is_1986",
    ageYears: 6,
    karma: 10,
    contributions: 2,
    activeIn: 3,
    achievements: ["Newcomer", "Joined Reddit", "Secured Account"],
    moreAchievements: 1,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-6y-g.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "HirokazuMiya",
    ageYears: 9,
    karma: 15,
    contributions: 6,
    activeIn: 5,
    achievements: ["Banana Baby", "Elder", "Joined Reddit"],
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-9y.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "Human_Expert5341",
    ageYears: 1,
    karma: 10,
    contributions: 6,
    activeIn: 7,
    achievements: ["New Share", "Hometown Hero", "Banana Enthusiast"],
    moreAchievements: 9,
    trophies: ["One-Year Club"],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-1y-b.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "IFEELITCUMING",
    ageYears: 9,
    karma: 44,
    contributions: 5,
    activeIn: 3,
    achievements: ["Elder", "Joined Reddit"],
    trophies: ["Nine-Year Club"],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-9y-b.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "Indagatrix9",
    ageYears: 1,
    karma: 10,
    contributions: 12,
    activeIn: 10,
    achievements: ["Banana Beginner", "Banana Baby", "Person of Interests"],
    moreAchievements: 4,
    trophies: ["One-Year Club"],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-1y-c.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "ron88222",
    ageYears: 11,
    karma: 14,
    contributions: 17,
    activeIn: 4,
    achievements: ["New Share", "Banana Enthusiast", "Banana Beginner"],
    moreAchievements: 6,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-11y-b.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "indaske",
    ageYears: 3,
    karma: 11,
    contributions: 5,
    activeIn: 3,
    achievements: ["Banana Enthusiast", "New Share", "Banana Beginner"],
    moreAchievements: 7,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-3y.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "InezLan",
    ageYears: 5,
    karma: 11,
    contributions: 2,
    activeIn: 3,
    achievements: ["Banana Aficionado", "Banana Beginner", "New Share"],
    moreAchievements: 24,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-5y-c.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
  {
    username: "Insdelenter",
    ageYears: 14,
    karma: 10,
    contributions: 6,
    activeIn: 3,
    achievements: ["Banana Baby", "Elder", "Newcomer"],
    moreAchievements: 1,
    trophies: [],
    subreddits: [],
    screenshot: { src: "/reddit-accounts/account-14y.webp", width: 1272, height: 634 },
    addedOn: "2026-12-23",
  },
];
