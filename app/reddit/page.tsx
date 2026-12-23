import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FlaskConical,
  Lock,
  MessageSquareText,
  PenLine,
  Plus,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { redditAccounts } from "@/data/reddit-accounts";
import { getService } from "@/data/services";
import { Container } from "@/components/ui/container";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { formatPrice } from "@/lib/payments";
import { BookOrderButton } from "@/components/reddit/book-order-button";
import { OrderLine } from "@/components/reddit/order-line";
import { TELEGRAM_URL } from "@/components/reddit/order-steps";
import { StickyOrderButton } from "@/components/reddit/sticky-order-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Reddit posting and commenting",
  description:
    "Get your brand mentioned on Reddit by aged accounts with niche-specific history. One account for one post or one comment, in the subreddit you choose. Comments from $29, posts from $39.",
};

/* The thread-style look: terminal type for the "system" lines, a serif
   italic for the "one" lines and the pricing title, Archivo Black for the
   big statements. Font families use the family-name: prefix so cn() keeps
   them next to font-weight classes. */
const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const SERIF = "font-[family-name:Georgia,Cambria,Times_New_Roman,serif]";
const SKY = "text-[#8db8ff]";

const SERVICE_SLUG = "reddit-comments-replies";


/**
 * Prices come from data/services.ts (the "posts" and "comments" plans of
 * Reddit Comments & Posts), the same place checkout reads them from, so the
 * price on a card is always the price charged.
 */
const SHOWCASE_COUNT = 6;

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const CONSOLE_LINES: { text: string; value?: string; tone?: string }[] = [
  { text: "$ karmalabs run --reddit", tone: "text-white" },
  { text: "> reading your brief", value: "ok" },
  { text: "> matching an account to your niche", value: "found" },
  { text: "> account age", value: "9+ years" },
  { text: "> profile history", value: "niche-specific" },
  { text: "> brand mentions on this account", value: "1" },
  { text: "> placing your comment", value: "live" },
  { text: "✓ live link sent to you", tone: "text-mint" },
];

const TAPE = ["Aged accounts", "High CQS", "Niche history", "One account, one mention", "No overload", "Lab status: open"];

const PROBLEMS = [
  {
    tag: "Removed",
    title: "New accounts get filtered",
    body: "Many subreddits remove posts and comments from new or low-karma accounts automatically, often before a single person sees them.",
  },
  {
    tag: "Downvoted",
    title: "Obvious ads sink",
    body: "Redditors spot a sales pitch in one line. A pushy comment gets buried, and it takes your brand down with it.",
  },
  {
    tag: "Flagged",
    title: "One account, too many mentions",
    body: "An account that drops the same brand in every thread stops looking like a person. It doesn’t last, and neither do its comments.",
  },
  {
    tag: "Ignored",
    title: "Right message, wrong place",
    body: "A great comment in the wrong subreddit reaches people who were never going to buy. Placement decides who sees you.",
  },
];

const COMPARISON = [
  { label: "Account age", fresh: "Days old", ours: "Up to {age} years old" },
  { label: "Profile history", fresh: "Empty, or random", ours: "Niche-specific activity" },
  { label: "Achievements", fresh: "None yet", ours: "Unlocked" },
  { label: "How it was set up", fresh: "Created in a hurry", ours: "Carefully created profile sessions" },
  { label: "Brand mentions per account", fresh: "As many as it can fit", ours: "One" },
  { label: "Where it posts", fresh: "Wherever it’s allowed", ours: "The location you choose" },
];

const INCLUDED = [
  "An aged account matched to your niche",
  "One account per mention, so none get overloaded",
  "Written to fit the subreddit or thread",
  "Posted in the location you choose",
  "The live link once it’s up",
];

const FAQ = [
  {
    q: "Can I choose where my post or comment goes?",
    a: "Yes. Every order goes to the subreddit or thread you choose. Send us the link or the subreddit name, and we match an account whose history fits it.",
  },
  {
    q: "Why only one brand mention per account?",
    a: "An account that keeps mentioning the same brand stops looking like a real Redditor. One account, one job keeps every mention natural, and that’s the whole method.",
  },
  {
    q: "What are the comments on the account screenshots?",
    a: "Warmup. They’re each account’s own everyday activity, not client work. It’s what gives an account a real, niche-specific history.",
  },
  {
    q: "Can I see the accounts before I order?",
    a: "Yes. Our account preview shows real profile screenshots with each account’s age, karma, achievements and trophies. Usernames are hidden to protect the accounts.",
    link: { href: "/reddit/acc-preview", label: "Open the account preview" },
  },
  {
    q: "Can an account get banned?",
    a: "It can happen to any Reddit account, including ours. That’s why the accounts in our preview are shown for information only.",
  },
  {
    q: "Do you take bigger orders?",
    a: "Yes. Orders of 10 or more get a 10% bulk discount. Tell us the mix of posts and comments you need and we’ll put it together.",
    link: { href: TELEGRAM_URL, label: "Ask about a bulk order on Telegram" },
  },
];

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn(MONO, "text-[0.8rem] uppercase tracking-[0.08em] text-white/60", className)}>
      <span aria-hidden="true">✦ </span>
      {children}
      <span aria-hidden="true"> ✦</span>
    </p>
  );
}

function SectionTitle({
  eyebrow,
  children,
  sub,
  className,
}: {
  eyebrow: string;
  children: React.ReactNode;
  sub?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-4 text-center", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="max-w-4xl text-[clamp(2rem,1.3rem+2.6vw,3.6rem)] uppercase leading-[0.98] tracking-[-0.03em] text-white">{children}</h2>
      {sub && <p className="max-w-2xl text-[1.05rem] text-white/70">{sub}</p>}
    </div>
  );
}

function Statement({ eyebrow, items, sub, tone }: { eyebrow: string; items: string[]; sub: string; tone: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <p
        className={cn(
          "flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-1 font-display text-[clamp(1.35rem,0.9rem+2vw,2.6rem)] uppercase leading-[1.08] tracking-[-0.02em]",
          tone,
        )}
      >
        {items.map((item, i) => (
          <span key={item} className="inline-flex items-center gap-4">
            {item}
            {i < items.length - 1 && (
              <span aria-hidden="true" className="hidden opacity-50 sm:inline">
                |
              </span>
            )}
          </span>
        ))}
      </p>
      <p className={cn(MONO, "text-[clamp(0.95rem,0.85rem+0.4vw,1.2rem)] uppercase italic tracking-[0.04em] text-coral")}>{sub}</p>
    </div>
  );
}

function LabStatus({ className, align = "center" }: { className?: string; align?: "center" | "start" }) {
  const chips = [
    { icon: FlaskConical, label: "Tested" },
    { icon: Zap, label: "Fast" },
    { icon: ShieldCheck, label: "Reliable" },
  ];
  return (
    <div className={cn("flex flex-wrap items-center gap-3", align === "center" ? "justify-center" : "justify-center lg:justify-start", className)}>
      <p className={cn(MONO, "inline-flex items-center gap-2.5 text-[0.95rem] font-bold uppercase tracking-[0.08em] text-mint")}>
        <span className="relative flex size-3" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70 motion-reduce:hidden" />
          <span className="relative inline-flex size-3 rounded-full bg-mint" />
        </span>
        Lab status: open
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {chips.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className={cn(MONO, "inline-flex items-center gap-2 rounded-[8px] border-2 border-white/15 bg-ink-2 px-3 py-1.5 text-[0.9rem] font-bold text-white")}
          >
            <Icon className="size-4 text-yellow" strokeWidth={2.25} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The hero's signature moment: a lab console that runs an order, line by line. */
function LabConsole() {
  return (
    <div className="relative">
      <style>{`
        @keyframes kl-line { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes kl-blink { 50% { opacity: 0; } }
        .kl-line { animation: kl-line .4s ease-out both; }
        .kl-cursor { animation: kl-blink 1s steps(1) infinite; }
        @media (prefers-reduced-motion: reduce) { .kl-line, .kl-cursor { animation: none; } }
      `}</style>
      <div className="overflow-hidden rounded-[18px] border-2 border-white/20 bg-[#0b0c0d] shadow-[8px_8px_0_0_#7ED6A4]">
        <div className="flex items-center gap-3 border-b-2 border-white/10 bg-[#24272b] px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-3 rounded-full bg-red" />
            <span className="size-3 rounded-full bg-yellow" />
            <span className="size-3 rounded-full bg-mint" />
          </span>
          <span className={cn(MONO, "text-[0.8rem] text-white/60")}>karma-labs — reddit-lab</span>
        </div>
        <ol className={cn(MONO, "flex flex-col gap-2.5 px-5 py-6 text-[clamp(0.8rem,0.72rem+0.3vw,0.95rem)] sm:px-6")} aria-label="How an order runs">
          {CONSOLE_LINES.map((line, i) => (
            <li
              key={line.text}
              className={cn("kl-line flex items-baseline gap-2", line.tone ?? "text-white/75")}
              style={{ animationDelay: `${0.35 + i * 0.32}s` }}
            >
              <span className="min-w-0">{line.text}</span>
              {line.value && (
                <>
                  <span aria-hidden="true" className="min-w-4 flex-1 overflow-hidden whitespace-nowrap text-white/20">
                    {".".repeat(60)}
                  </span>
                  <span className="shrink-0 font-bold text-yellow">{line.value}</span>
                </>
              )}
            </li>
          ))}
          <li className="kl-line flex items-center gap-2 pt-2 font-bold uppercase tracking-[0.08em] text-mint" style={{ animationDelay: `${0.35 + CONSOLE_LINES.length * 0.32}s` }}>
            Lab status: open
            <span aria-hidden="true" className="kl-cursor inline-block h-[1.1em] w-[0.6em] bg-mint" />
          </li>
        </ol>
      </div>
    </div>
  );
}

function Ornament() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3 text-white/50">
      <span className="h-px w-16 bg-white/30" />
      ✦
      <span className="h-px w-16 bg-white/30" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function RedditPage() {
  const service = getService(SERVICE_SLUG);
  const plans = service?.pricing?.plans ?? [];
  const postPrice = plans.find((p) => p.id === "posts")?.price ?? 39;
  const commentPrice = plans.find((p) => p.id === "comments")?.price ?? 29;

  const byAge = [...redditAccounts].sort((a, b) => b.ageYears - a.ageYears);
  const showcase = byAge.slice(0, SHOWCASE_COUNT);
  const maxAge = byAge[0]?.ageYears ?? 0;

  const checklist = [`Up to ${maxAge} years old`, "Achievements unlocked", "Niche-specific activities", "Carefully created profile sessions"];

  return (
    <div className="relative isolate overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />

      {/* Hero */}
      <section className="pb-20 pt-32 sm:pt-36 lg:pb-24 lg:pt-40">
        <Container>
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <Eyebrow>Karma Labs Reddit posting and commenting</Eyebrow>
            <h1 className="mt-6 max-w-[15ch] font-display text-[clamp(2.4rem,1rem+5.6vw,6rem)] uppercase leading-[0.92] tracking-[-0.035em] text-mint lg:max-w-none">
              Finally, the working <br className="hidden lg:block" />
              Reddit solution
            </h1>
            <p className={cn(MONO, "mt-5 text-[clamp(1rem,0.85rem+0.6vw,1.4rem)] uppercase italic tracking-[0.06em] text-coral")}>
              For posts &amp; comments
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
              <p className="max-w-xl text-[1.1rem] leading-relaxed text-white/75">
                Get your brand mentioned on Reddit by aged accounts with real, niche-specific history. You pick the subreddit, we
                pick the right account, and you get the live link. No fresh accounts. No overload. No guesswork.
              </p>
              <div id="reddit-hero-cta" className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="#how-to-order" size="lg" arrow>
                  Place Reddit order
                </ButtonLink>
                <ButtonLink href="/reddit/acc-preview" variant="secondary" size="lg">
                  View our accounts
                </ButtonLink>
              </div>
              <LabStatus className="mt-9" align="start" />
            </div>
            <div className="min-w-0">
              <LabConsole />
            </div>
          </div>
        </Container>
      </section>

      {/* Tape */}
      <div aria-hidden="true" className="relative -mx-4 -rotate-[1.5deg] border-y-2 border-ink bg-yellow py-3 shadow-[0_6px_0_0_#000]">
        <p className={cn(MONO, "flex gap-6 overflow-hidden whitespace-nowrap text-[0.95rem] font-bold uppercase tracking-[0.1em] text-ink")}>
          {[0, 1, 2].flatMap((n) =>
            TAPE.map((t) => (
              <span key={`${n}-${t}`} className="inline-flex shrink-0 items-center gap-6">
                {t}
                <span>✦</span>
              </span>
            )),
          )}
        </p>
      </div>

      {/* Thread statements */}
      <section className="py-24 lg:py-28">
        <Container className="flex flex-col gap-16">
          <Statement
            eyebrow="Skip the struggle"
            items={["We help your brand reach the right Reddit audience"]}
            sub="With our enhanced posting and commenting method"
            tone="text-yellow"
          />
          <Statement
            eyebrow="We have the stock of"
            items={["9+ year old accounts", "High CQS accounts"]}
            sub="With niche-specific history"
            tone={SKY}
          />
          <Statement
            eyebrow="Check out the account screenshots"
            items={["One account", "One brand mention", "One comment", "No overload"]}
            sub="The comments you see are only for warmup"
            tone="text-white"
          />
        </Container>
      </section>

      {/* The struggle */}
      <section className="border-t-2 border-white/10 py-20 lg:py-24">
        <Container>
          <SectionTitle eyebrow="The struggle" sub="Most brands try Reddit once, watch their posts vanish, and decide it doesn’t work. It does. It just doesn’t work like that.">
            Why most Reddit marketing <span className="text-coral">never gets seen</span>
          </SectionTitle>

          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map((p) => (
              <li key={p.title} className="flex flex-col rounded-[16px] border-2 border-white/15 bg-ink-2 p-6">
                <span
                  className={cn(
                    MONO,
                    "inline-flex w-fit items-center gap-1.5 rounded-[6px] border-2 border-red/70 bg-red/15 px-2 py-0.5 text-[0.75rem] font-bold uppercase tracking-[0.1em] text-coral",
                  )}
                >
                  <X className="size-3.5" strokeWidth={3} aria-hidden="true" />
                  {p.tag}
                </span>
                <h3 className="mt-5 text-[1.3rem] leading-[1.1] tracking-[-0.02em] text-white">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-white/65">{p.body}</p>
              </li>
            ))}
          </ul>

          <p className="mx-auto mt-12 max-w-3xl text-center text-[clamp(1.15rem,1rem+0.5vw,1.45rem)] leading-snug text-white">
            Karma Labs fixes all four: <span className="text-yellow">aged accounts</span>, <span className={SKY}>niche history</span>,{" "}
            <span className="text-mint">one mention per account</span>, and <span className="text-coral">the location you choose</span>.
          </p>
        </Container>
      </section>

      {/* Profile showcase in a browser window */}
      <section className="pb-20 lg:pb-24">
        <Container>
          <div className="overflow-hidden rounded-[18px] border-2 border-white/20 bg-ink-2 shadow-[8px_8px_0_0_#000]">
            <div className="flex items-center gap-3 border-b-2 border-white/10 bg-[#24272b] px-4 py-3">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-3 rounded-full bg-red" />
                <span className="size-3 rounded-full bg-yellow" />
                <span className="size-3 rounded-full bg-mint" />
              </span>
              <span className={cn(MONO, "inline-flex min-w-0 items-center gap-2 truncate text-[0.85rem] text-white/70")}>
                <Lock className="size-3.5 shrink-0 text-yellow" strokeWidth={2.5} aria-hidden="true" />
                karmalabs.cc/reddit/acc-preview
              </span>
            </div>

            <div className="p-3 sm:p-5">
              <div className="rounded-[14px] border-[3px] border-red bg-ink p-4 sm:p-7">
                <div className="flex flex-col items-center gap-2 text-center">
                  <p className={cn(MONO, "text-[0.8rem] uppercase tracking-[0.1em] text-white/60")}>Karma Labs</p>
                  <h2 className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.4rem)] uppercase italic leading-none tracking-[-0.03em]">
                    Profile <span className="text-red">showcase</span>
                  </h2>
                  <p className="mt-1 max-w-lg text-white/65">Real profiles from our stock. Usernames blurred, everything else as it is.</p>
                </div>

                <ul className="mt-8 grid gap-x-5 gap-y-8 md:grid-cols-2">
                  {showcase.map((a, i) => (
                    <li key={a.screenshot.src} className="relative">
                      <div className="overflow-hidden rounded-[12px] border-2 border-ink bg-cream p-1">
                        <Image
                          src={a.screenshot.src}
                          width={a.screenshot.width}
                          height={a.screenshot.height}
                          alt={`Reddit profile, ${a.ageYears}+ years old, username hidden`}
                          sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 92vw"
                          className="h-auto w-full rounded-[8px]"
                        />
                      </div>
                      <span
                        className={cn(
                          "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[8px] border-2 border-ink bg-yellow px-4 py-1.5 font-display text-[clamp(1.1rem,0.9rem+0.8vw,1.6rem)] tracking-[-0.02em] text-ink shadow-[4px_4px_0_0_#000]",
                          i % 2 === 0 ? "-rotate-3" : "rotate-2",
                        )}
                      >
                        {a.ageYears}+ Year Old
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex justify-center">
                  <Link href="/reddit/acc-preview" className={buttonClasses({ variant: "secondary", size: "md" })}>
                    See all accounts
                    <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <p className="mx-auto mt-6 max-w-3xl text-center text-[0.95rem] text-white/60">
            The accounts shown above may get banned or deleted later. They are shown for information purposes only.
          </p>
        </Container>
      </section>

      {/* Side by side */}
      <section className="border-t-2 border-white/10 py-20 lg:py-24">
        <Container>
          <SectionTitle eyebrow="Side by side" sub="Same comment, two very different accounts. Only one of them gets read.">
            Fresh account <span className="text-white/40">vs.</span> <span className="text-yellow">Karma Labs account</span>
          </SectionTitle>

          <div className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-[18px] border-2 border-white/15 bg-ink-2">
            <div className="grid grid-cols-2 border-b-2 border-white/10 sm:grid-cols-[1.1fr_1fr_1fr]">
              <span className="hidden sm:block" />
              <p className={cn(MONO, "px-5 py-4 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-white/50")}>Fresh account</p>
              <p className={cn(MONO, "bg-yellow px-5 py-4 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-ink")}>Karma Labs account</p>
            </div>
            <dl>
              {COMPARISON.map((row) => (
                <div key={row.label} className="grid grid-cols-2 border-b-2 border-white/10 last:border-b-0 sm:grid-cols-[1.1fr_1fr_1fr]">
                  <dt className="col-span-2 px-5 pt-4 text-[0.95rem] font-bold text-white sm:col-span-1 sm:py-4">{row.label}</dt>
                  <dd className="flex items-start gap-2 px-5 py-3 text-[0.95rem] text-white/50 sm:py-4">
                    <X className="mt-0.5 size-4 shrink-0 text-coral" strokeWidth={3} aria-hidden="true" />
                    <span>
                      <span className="sr-only">Fresh account: </span>
                      {row.fresh}
                    </span>
                  </dd>
                  <dd className="flex items-start gap-2 bg-yellow/[0.07] px-5 py-3 text-[0.95rem] font-semibold text-white sm:py-4">
                    <Check className="mt-0.5 size-4 shrink-0 text-mint" strokeWidth={3} aria-hidden="true" />
                    <span>
                      <span className="sr-only">Karma Labs account: </span>
                      {row.ours.replace("{age}", String(maxAge))}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* Account checklist in a terminal */}
      <section className="pb-20 lg:pb-24">
        <Container>
          <div className={cn(MONO, "mx-auto max-w-3xl overflow-hidden rounded-[14px] border-2 border-white/15 bg-[#0b0c0d] text-center")}>
            <p className="border-b-2 border-white/10 px-5 py-3 text-[0.85rem] text-white/55">— Account showcase —</p>
            <div className="flex flex-col gap-3 px-5 py-8 text-[clamp(0.95rem,0.85rem+0.45vw,1.2rem)] uppercase tracking-[0.04em]">
              {checklist.map((line) => (
                <p key={line}>
                  <span aria-hidden="true" className="hidden text-white/45 sm:inline">
                    ****{" "}
                  </span>
                  {line}
                  <span aria-hidden="true" className="hidden text-white/45 sm:inline">
                    {" "}****
                  </span>
                </p>
              ))}
              <p aria-hidden="true" className="mt-2 overflow-hidden whitespace-nowrap text-white/35">
                {"-".repeat(120)}
              </p>
              <p className="font-bold text-yellow">Total bulletproof Reddit posting and commenting method</p>
              <p aria-hidden="true" className="overflow-hidden whitespace-nowrap text-white/35">
                {"*".repeat(120)}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* The formula */}
      <section className="border-t-2 border-white/10 py-20 lg:py-24">
        <Container className="flex flex-col items-center text-center">
          <Eyebrow>We only use</Eyebrow>
          <p className="mt-6 flex flex-col gap-1 text-[clamp(2rem,1.2rem+3.4vw,4.2rem)] leading-[1.05]">
            <span>
              <em className={cn(SERIF, "font-normal text-white/60")}>one account</em>{" "}
              <span className="font-display uppercase tracking-[-0.02em] text-cream">for</span>
            </span>
            <span>
              <em className={cn(SERIF, "font-normal text-white/60")}>one</em>{" "}
              <span className={cn("font-display uppercase tracking-[-0.02em]", SKY)}>post</span>
            </span>
            <span>
              <em className={cn(SERIF, "font-normal text-white/60")}>one</em>{" "}
              <span className="font-display uppercase tracking-[-0.02em] text-mint">comment</span>
            </span>
          </p>
          <p className="mt-8 max-w-2xl text-[1.1rem] leading-relaxed text-white/75">
            That’s the formula. Every account does a single job, so no account is ever overloaded with brand mentions. Each one keeps
            looking like what it is: a real Redditor with years of history, talking about something it knows.
          </p>
        </Container>
      </section>

      {/* How to place an order */}
      <section id="how-to-order" className="scroll-mt-[-2rem] border-t-2 border-white/10 py-20 lg:py-24">
        <Container>
          <SectionTitle eyebrow="How it works" sub="Four stops from first message to live link. You only pay once we’ve confirmed your order is doable.">
            How to place <span className="text-mint">an order</span>
          </SectionTitle>
          <OrderLine commentPrice={commentPrice} postPrice={postPrice} maxAge={maxAge} className="mt-12" />
          <div className="mt-10 flex flex-col items-center gap-3">
            <BookOrderButton commentPrice={commentPrice} postPrice={postPrice} maxAge={maxAge} size="lg" label="Place an order" />
            <p className={cn(MONO, "text-[0.75rem] uppercase tracking-[0.1em] text-white/45")}>No payment until stop 03</p>
          </div>
        </Container>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 border-t-2 border-white/10 py-20 lg:py-24">
        <Container className="flex flex-col items-center">
          <Eyebrow>Pricing</Eyebrow>
          <div className="mt-6 flex flex-col items-center gap-4">
            <Ornament />
            <h2 className={cn(SERIF, "text-[clamp(2.4rem,1.6rem+3vw,4rem)] font-normal italic leading-none tracking-[-0.01em] text-red")}>
              Karma Labs pricing
            </h2>
            <Ornament />
          </div>
          <p className="mt-6 max-w-xl text-center text-white/70">Pay per mention. No packages to decode, no monthly retainer.</p>

          <div className="mt-12 grid w-full max-w-4xl gap-6 md:grid-cols-2">
            <article className="flex flex-col rounded-[20px] border-2 border-ink bg-cream p-7 text-ink shadow-[6px_6px_0_0_#7ED6A4] sm:p-8">
              <p className={cn(SERIF, "inline-flex items-center gap-2 text-[1.05rem] italic text-yellow-deep")}>
                <MessageSquareText className="size-4" strokeWidth={2.25} aria-hidden="true" />
                Commenting
              </p>
              <h3 className="mt-3 flex flex-wrap items-baseline gap-x-3 font-display text-[1.9rem] leading-none tracking-[-0.02em]">
                One comment <span className="text-[2.2rem] text-red">{formatPrice(commentPrice)}</span>
              </h3>
              <p className="mt-4 text-muted">1 brand mention at the location of your choice.</p>
              <p className="mt-2 text-[0.95rem] text-muted">Best for answering “what should I use?” threads where buyers are already deciding.</p>
              <div className="mt-auto pt-8">
                <BookOrderButton
                  plan={{ name: "One comment", price: commentPrice }}
                  commentPrice={commentPrice}
                  postPrice={postPrice}
                  maxAge={maxAge}
                  className="w-full"
                />
              </div>
            </article>

            <article className="flex flex-col rounded-[20px] border-2 border-ink bg-cream p-7 text-ink shadow-[6px_6px_0_0_#8db8ff] sm:p-8">
              <p className={cn(SERIF, "inline-flex items-center gap-2 text-[1.05rem] italic text-yellow-deep")}>
                <PenLine className="size-4" strokeWidth={2.25} aria-hidden="true" />
                Posting
              </p>
              <h3 className="mt-3 flex flex-wrap items-baseline gap-x-3 font-display text-[1.9rem] leading-none tracking-[-0.02em]">
                One post <span className="text-[2.2rem] text-red">{formatPrice(postPrice)}</span>
              </h3>
              <p className="mt-4 text-muted">1 branded post in the subreddit or location of your choice.</p>
              <p className="mt-2 text-[0.95rem] text-muted">Best for launches, announcements and starting your own conversation.</p>
              <div className="mt-auto pt-8">
                <BookOrderButton
                  plan={{ name: "One post", price: postPrice }}
                  commentPrice={commentPrice}
                  postPrice={postPrice}
                  maxAge={maxAge}
                  className="w-full"
                />
              </div>
            </article>
          </div>

          <div className="mt-8 w-full max-w-4xl rounded-[16px] border-2 border-white/15 bg-ink-2 p-6">
            <p className={cn(MONO, "text-[0.8rem] font-bold uppercase tracking-[0.1em] text-white/55")}>Every order includes</p>
            <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-white/85">
                  <Check className="mt-0.5 size-4 shrink-0 text-mint" strokeWidth={3} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-8 text-center text-white/60">
            Need a specific account age, niche or a bigger order?{" "}
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-white underline decoration-2 underline-offset-4 hover:decoration-yellow">
              Message us on Telegram
            </a>
            .
          </p>
        </Container>
      </section>

      {/* FAQ */}
      <section className="border-t-2 border-white/10 py-20 lg:py-24">
        <Container>
          <SectionTitle eyebrow="Lab notes">
            Questions, <span className="text-yellow">answered</span>
          </SectionTitle>
          <div className="mx-auto mt-12 flex max-w-3xl flex-col gap-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-[14px] border-2 border-white/15 bg-ink-2 open:border-white/35">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.05rem] font-bold text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus className="size-5 shrink-0 text-yellow transition-transform group-open:rotate-45" strokeWidth={2.75} aria-hidden="true" />
                </summary>
                <div className="px-5 pb-5 text-white/70">
                  <p>{f.a}</p>
                  {f.link && (
                    <Link
                      href={f.link.href}
                      target={f.link.href.startsWith("http") ? "_blank" : undefined}
                      rel={f.link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="mt-3 inline-flex items-center gap-1.5 font-bold text-yellow underline decoration-2 underline-offset-4"
                    >
                      {f.link.label}
                      <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* Final call */}
      <section className="pb-24 lg:pb-32">
        <Container>
          <div className="flex flex-col items-center gap-6 rounded-[24px] border-2 border-ink bg-cream px-6 py-12 text-center text-ink shadow-[8px_8px_0_0_#D63D52] sm:px-12 lg:py-16">
            <p className={cn(MONO, "inline-flex items-center gap-2.5 text-[0.85rem] font-bold uppercase tracking-[0.1em] text-[#1f7a4a]")}>
              <span className="relative flex size-2.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-80 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full border border-ink bg-mint" />
              </span>
              Lab status: open
            </p>
            <h2 className="max-w-3xl text-[clamp(2rem,1.3rem+2.8vw,3.6rem)] uppercase leading-[0.98] tracking-[-0.03em]">
              Your brand’s next Reddit mention is <span className="text-red">one account away.</span>
            </h2>
            <p className="max-w-xl text-muted">Pick a subreddit, pick a post or a comment, and let the lab do the rest.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#pricing" size="lg" arrow>
                See pricing
              </ButtonLink>
              <BookOrderButton commentPrice={commentPrice} postPrice={postPrice} maxAge={maxAge} variant="dark" size="lg" />
            </div>
          </div>
        </Container>
      </section>
      <StickyOrderButton heroId="reddit-hero-cta" targetId="how-to-order" fromPrice={Math.min(commentPrice, postPrice)} />
    </div>
  );
}
