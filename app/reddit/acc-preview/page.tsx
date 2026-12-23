import type { Metadata } from "next";
import { SHOW_USERNAMES, redditAccounts } from "@/data/reddit-accounts";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { AccountGallery } from "@/components/reddit/account-gallery";
import { BookOrderButton } from "@/components/reddit/book-order-button";
import { StickyOrderButton } from "@/components/reddit/sticky-order-button";
import { getService } from "@/data/services";

/* Linked from the Reddit menu; still kept out of search results. */
export const metadata: Metadata = {
  title: "Reddit account preview",
  description: "A preview of the Reddit accounts Karma Labs uses for posts and comments.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function RedditAccountPreviewPage() {
  // Usernames never reach the browser while they're hidden.
  const accounts = [...redditAccounts]
    .sort((a, b) => b.addedOn.localeCompare(a.addedOn) || b.ageYears - a.ageYears)
    .map((a) => (SHOW_USERNAMES ? a : { ...a, username: "", displayName: undefined }));
  const ages = accounts.map((a) => a.ageYears);
  const karma = accounts.map((a) => a.karma);
  const verified = accounts.filter((a) => a.trophies.includes("Verified Email")).length;
  const plans = getService("reddit-comments-replies")?.pricing?.plans ?? [];
  const order = {
    commentPrice: plans.find((p) => p.id === "comments")?.price ?? 29,
    postPrice: plans.find((p) => p.id === "posts")?.price ?? 39,
    maxAge: Math.max(...ages),
  };
  const range = (xs: number[]) => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);

  const summary = [
     { label: "Accounts", value: 1100 },
  { label: "Reddit age", value: `${range(ages)} years` },
  { label: "Karma", value: `${range([18, 5000])}+` },
  { label: "Achievements Unlocked", value: "10+" },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-ink pb-24 pt-32 text-white sm:pt-36 lg:pb-32 lg:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />
      <Container>
        <SectionHeading
          as="h1"
          invert
          eyebrow="Reddit / Account preview"
          title="Aged Reddit Accounts"
          accent={`${Math.min(...ages)} to ${Math.max(...ages)}+ Years Old.`}
          description="A preview of the Reddit accounts we use for posts and comments, with each profile’s age, karma, contributions, achievements and trophies. Usernames are hidden. Click any screenshot to see it full size."
        />

        <dl className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summary.map((s) => (
            <div key={s.label} className="rounded-[16px] border-2 border-white/15 bg-ink-2 px-5 py-4">
              <dt className="text-eyebrow text-white/55">{s.label}</dt>
              <dd className="mt-2 font-display text-[clamp(1.5rem,1.2rem+0.8vw,2rem)] leading-none tracking-[-0.03em] text-white">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div id="acc-hero-cta" className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <BookOrderButton {...order} size="lg" label="Place an order" />
          <ButtonLink href="/reddit#how-to-order" variant="secondary" size="lg">
            How ordering works
          </ButtonLink>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t-2 border-white/10 pt-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-yellow px-3.5 py-1.5 text-eyebrow text-ink shadow-[3px_3px_0_0_#000]">
              <span className="relative flex size-2.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full border border-ink bg-red" />
              </span>
              Updated regularly
            </p>
            <h2 className="mt-5 text-[clamp(1.9rem,1.3rem+1.8vw,3rem)] leading-[1.02] tracking-[-0.03em] text-white">
              New accounts <em className="text-yellow">added regularly.</em>
            </h2>
            <p className="mt-3 max-w-xl text-white/70">Ask us for the latest list if you need a specific age or niche.</p>
          </div>
        </div>

        <div className="mt-10">
          <AccountGallery accounts={accounts} />
        </div>

        <div className="mt-16 flex flex-col gap-6 rounded-[20px] border-2 border-ink bg-cream p-7 text-ink shadow-[6px_6px_0_0_#D63D52] sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-eyebrow text-red">Ready to start?</p>
            <h2 className="mt-3 text-[clamp(1.7rem,1.3rem+1.2vw,2.4rem)] leading-[1.05] tracking-[-0.03em]">
              Run your Reddit campaign with these accounts.
            </h2>
            <p className="mt-3 max-w-xl text-muted">Choose posts or comments and replies, or tell us what you need.</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <BookOrderButton {...order} size="lg" label="Place an order" />
            <ButtonLink href="/reddit#pricing" variant="secondary" size="lg">
              See Reddit pricing
            </ButtonLink>
          </div>
        </div>
      </Container>
      <StickyOrderButton heroId="acc-hero-cta" order={order} fromPrice={Math.min(order.commentPrice, order.postPrice)} />
    </section>
  );
}
