import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { categories, categoryTheme } from "@/data/categories";
import { Container, Section } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Steps, DEFAULT_PROCESS } from "@/components/home/process";
import { FinalCTA } from "@/components/home/final-cta";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "Karma Labs is a technology studio for community-led growth: marketing services, community intelligence and Telegram automation software.",
};

const PRINCIPLES = [
  {
    title: "Useful beats loud",
    body: "Communities reward people who help. Every comment, answer and recommendation we produce has to be worth reading on its own.",
    bg: "bg-red-soft",
  },
  {
    title: "Research before execution",
    body: "We study the community, the competitors and the audience before we post, build or recommend anything.",
    bg: "bg-blue-soft",
  },
  {
    title: "Build software when work repeats",
    body: "When a task comes up again and again, we build a tool for it. TG-Ads, TG-Warmup and TG-Ads Extension each automate one repetitive job.",
    bg: "bg-yellow-soft",
  },
  {
    title: "Honest by default",
    body: "We show real work and real results only. No invented testimonials, inflated numbers or borrowed logos.",
    bg: "bg-cream",
  },
];

const WE_DO = [
  "Follow each community’s rules and Reddit’s content policy",
  "Write for the thread, not for the brand",
  "Share links to the work we publish for you",
  "Confirm scope and price before you pay",
];

const WE_DONT = [
  "Post fake reviews or fabricated endorsements",
  "Spam threads or flood communities",
  "Sell artificial installs or engagement",
  "Inflate results in reports",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        kicker="About Karma Labs"
        kickerTone="yellow"
        title="A technology studio"
        accent="for community‑led growth."
        description="Karma Labs combines marketing services, community intelligence and software. We help businesses grow where their customers already talk, and we build tools for the parts of that work that repeat."
        actions={
          <>
            <ButtonLink href="/solutions" size="lg" arrow>
              Explore solutions
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg">
              Contact us
            </ButtonLink>
          </>
        }
      />

      {/* What we are */}
      <Section className="border-b-2 border-ink bg-cream" aria-labelledby="about-what">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="about-what" className="text-h2 text-ink">
                Not an agency. Not only a software company.
              </h2>
            </div>
            <div className="space-y-5 text-lead text-muted lg:col-span-7">
              <p>
                Most growth work happens in two places that rarely talk to each other: the people doing the marketing,
                and the tools that are meant to support them. We do both.
              </p>
              <p>
                Our services put brands inside the conversations that matter on Reddit, Quora and extension
                marketplaces. Our research turns those conversations into decisions. Our software takes the repetitive
                work in Telegram advertising off your team&rsquo;s plate.
              </p>
            </div>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {categories.map((c) => {
              const theme = categoryTheme[c.id];
              return (
                <a
                  key={c.id}
                  href={`/solutions#${c.anchor}`}
                  className={cn(
                    "group rounded-[var(--radius-card)] border-2 border-ink p-6 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md",
                    theme.fill,
                  )}
                >
                  <span className="text-eyebrow opacity-90">{c.number}</span>
                  <h3 className="mt-3 text-2xl leading-tight tracking-[-0.03em]">{c.name}</h3>
                  <p className="mt-2 font-medium leading-relaxed">{c.tagline}</p>
                </a>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Principles */}
      <Section aria-labelledby="about-principles">
        <Container>
          <SectionHeading
            id="about-principles"
            title="How we think about the work"
            description="Four principles that decide what we take on and how we do it."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className={cn("rounded-[var(--radius-card)] border-2 border-ink p-7 shadow-nb sm:p-9", p.bg)}>
                <h3 className="text-2xl leading-tight tracking-[-0.035em] text-ink">{p.title}</h3>
                <p className="mt-3 max-w-md font-medium leading-relaxed text-ink/80">{p.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Do / don't */}
      <Section aria-labelledby="about-standards" className="border-y-2 border-ink bg-cream">
        <Container>
          <SectionHeading
            id="about-standards"
            title="Where we draw the line"
            description="Community marketing only works when communities trust it. These are the standards we hold ourselves to."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-[var(--radius-card)] border-2 border-ink bg-cream shadow-nb">
              <h3 className="border-b-2 border-ink bg-mint px-7 py-4 text-xl text-ink">We always</h3>
              <ul className="space-y-3.5 p-7">
                {WE_DO.map((item) => (
                  <li key={item} className="flex items-start gap-3 font-medium text-ink">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint">
                      <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-card)] border-2 border-ink bg-cream shadow-nb">
              <h3 className="border-b-2 border-ink bg-red px-7 py-4 text-xl text-white">We never</h3>
              <ul className="space-y-3.5 p-7">
                {WE_DONT.map((item) => (
                  <li key={item} className="flex items-start gap-3 font-medium text-ink">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-red text-white">
                      <X className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      {/* Process */}
      <Section aria-labelledby="about-process">
        <Container>
          <SectionHeading id="about-process" title="How we work" layout="stacked" />
          <Steps steps={DEFAULT_PROCESS} className="mt-14" />
        </Container>
      </Section>

      <FinalCTA />
    </>
  );
}
