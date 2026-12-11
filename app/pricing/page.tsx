import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { services } from "@/data/services";
import { categoryTheme, getCategory } from "@/data/categories";
import { Container, Section } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PricingPlans } from "@/components/pricing/pricing-section";
import { FinalCTA } from "@/components/home/final-cta";
import { SERVICE_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Plans and prices for Karma Labs services and products: Chrome extension installs, Reddit posts and comments, and TG-Ads.",
};

export default function PricingPage() {
  const priced = services.filter((s) => s.pricing);
  const onRequest = services.filter((s) => !s.pricing);

  return (
    <>
      <PageHero
        kicker="Pricing"
        title="Clear plans."
        accent="Simple payments."
        description="Choose a plan and make a payment, or ask us for a quote on the services priced by scope."
        actions={
          <>
            <ButtonLink href={`#${priced[0]?.slug ?? "quote"}`} size="lg" arrow>
              See plans
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg">
              Ask a question
            </ButtonLink>
          </>
        }
      >
        <ul className="mt-12 flex flex-wrap gap-3">
          {priced.map((s) => (
            <li key={s.slug}>
              <a
                href={`#${s.slug}`}
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-2 text-sm font-extrabold text-ink shadow-nb-sm transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-nb"
              >
                <span className={cn("size-2.5 rotate-45 border-[1.5px] border-ink", categoryTheme[s.category].dot)} aria-hidden="true" />
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      {priced.map((s, i) => {
        const theme = categoryTheme[s.category];
        return (
          <Section
            key={s.slug}
            id={s.slug}
            aria-labelledby={`${s.slug}-title`}
            className={cn("border-b-2 border-ink", i % 2 === 0 ? "bg-cream" : "bg-paper")}
          >
            <Container>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3">
                    <span className={cn("grid size-11 place-items-center rounded-[12px] border-2 border-ink shadow-nb-sm", theme.fill)}>
                      <Icon name={s.icon} className="size-5" />
                    </span>
                    <span className={cn("text-eyebrow", theme.text)}>
                      {s.kind === "product" ? s.productType : getCategory(s.category).name}
                    </span>
                  </div>
                  <h2 id={`${s.slug}-title`} className="mt-5 text-h2 text-ink">
                    {s.name}
                  </h2>
                  <p className="mt-4 text-lead text-muted">{s.summary}</p>
                </div>
                <Link
                  href={SERVICE_LINKS[s.key].details}
                  className="inline-flex shrink-0 items-center gap-1.5 text-[0.9375rem] font-extrabold text-ink underline decoration-2 underline-offset-[5px] hover:decoration-red"
                >
                  {s.kind === "product" ? "Product" : "Service"} details
                  <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
                </Link>
              </div>
              <PricingPlans service={s} className="mt-12" />
            </Container>
          </Section>
        );
      })}

      <Section id="quote" aria-labelledby="quote-title" className="border-b-2 border-ink">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <p className="text-eyebrow text-red">Priced on request</p>
          <h2 id="quote-title" className="mt-5 text-h2 text-ink">
            Priced on your scope.
          </h2>
          <p className="mt-4 max-w-2xl text-lead text-muted">
            These depend on what you need. Tell us your goals and we&rsquo;ll send a quote.
          </p>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {onRequest.map((s) => {
              const theme = categoryTheme[s.category];
              return (
                <li key={s.slug} className="flex flex-col overflow-hidden rounded-[18px] border-2 border-ink bg-cream shadow-nb">
                  <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />
                  <div className="flex flex-1 flex-col p-6">
                    <span className={cn("grid size-11 place-items-center rounded-[12px] border-2 border-ink shadow-nb-sm", theme.fill)}>
                      <Icon name={s.icon} className="size-5" />
                    </span>
                    <h3 className="mt-5 text-[1.3rem] leading-tight tracking-[-0.03em] text-ink">{s.name}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{s.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-6">
                      <Link href={`/contact?service=${s.slug}`} className={buttonClasses({ variant: "primary", size: "sm" })}>
                        Get a quote
                      </Link>
                      <Link
                        href={SERVICE_LINKS[s.key].details}
                        className="text-sm font-extrabold text-ink underline decoration-2 underline-offset-4 hover:decoration-red"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      <FinalCTA
        title="Not sure which plan fits?"
        description="Tell us what you’re building and we’ll recommend the right plan or combination."
        primary={{ label: "Contact us", href: "/contact" }}
        secondary={{ label: "Explore solutions", href: "/solutions" }}
        tone="light"
      />
    </>
  );
}
