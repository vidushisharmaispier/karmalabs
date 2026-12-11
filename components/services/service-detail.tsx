import Link from "next/link";
import { ArrowRight, Check, ChevronRight, X } from "lucide-react";
import type { Service } from "@/data/services";
import { getRelatedServices } from "@/data/services";
import { categoryTheme, getCategory } from "@/data/categories";
import { Container, Section } from "@/components/ui/container";
import { SectionHeading, Sticker } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ServiceVisual } from "@/components/mockups/service-visual";
import { Steps } from "@/components/home/process";
import { FinalCTA } from "@/components/home/final-cta";
import { FAQ } from "./faq";
import { PaymentButton, PaymentCTA } from "./payment-cta";
import { PricingPlans } from "@/components/pricing/pricing-section";
import { formatPrice, startingPrice } from "@/lib/payments";
import { cn } from "@/lib/utils";

export function ServiceDetail({ service }: { service: Service }) {
  const category = getCategory(service.category);
  const theme = categoryTheme[service.category];
  const isProduct = service.kind === "product";
  const related = getRelatedServices(service, 3);
  const tone = service.category === "community" ? "red" : service.category === "intelligence" ? "blue" : "yellow";

  return (
    <>
      {/* 1. Hero ------------------------------------------------------- */}
      <section className="relative isolate overflow-x-clip border-b-2 border-ink pb-16 pt-32 sm:pt-36 lg:pb-24 lg:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />

        <Container>
          <nav aria-label="Breadcrumb" className="animate-rise text-eyebrow text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href={isProduct ? "/products" : "/solutions"} className="hover:text-ink hover:underline">
                  {isProduct ? "Products" : "Solutions"}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" strokeWidth={3} />
              </li>
              <li>
                <Link href={`/solutions#${category.anchor}`} className="hover:text-ink hover:underline">
                  {category.name}
                </Link>
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className={cn(isProduct ? "lg:col-span-8" : "lg:col-span-6")}>
              <div className="animate-rise" style={{ animationDelay: "40ms" }}>
                <Sticker tone={tone}>
                  <Icon name={service.icon} className="size-4" />
                  {service.name}
                  {isProduct && <span className="opacity-80">/ {service.productType}</span>}
                </Sticker>
              </div>
              <h1
                className={cn(
                  "animate-rise mt-7 text-ink",
                  isProduct ? "text-display" : "text-[clamp(2.3rem,1rem+3.4vw,3.9rem)] leading-[1] tracking-[-0.045em]",
                )}
                style={{ animationDelay: "80ms" }}
              >
                {service.hero.title}
              </h1>
              <p className="animate-rise mt-6 max-w-xl text-lead text-muted" style={{ animationDelay: "140ms" }}>
                {service.hero.text}
              </p>
              <div className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "200ms" }}>
                {service.pricing ? (
                  <ButtonLink href="#pricing" size="lg" arrow>
                    See pricing
                  </ButtonLink>
                ) : (
                  <PaymentButton serviceKey={service.key} size="lg" label="Get started →" />
                )}
                <ButtonLink href="#how-it-works" variant="secondary" size="lg">
                  See how it works
                </ButtonLink>
              </div>
            </div>

            {!isProduct && (
              <div className="animate-rise relative lg:col-span-6" style={{ animationDelay: "160ms" }}>
                <div className={cn("relative rotate-[0.6deg] rounded-[16px] border-2 border-ink p-4 shadow-nb-lg sm:p-6", theme.fill)}>
                  <div aria-hidden="true" className="absolute inset-0 rounded-[20px] bg-grid-light" />
                  <div className="relative -rotate-[0.6deg]">
                    <ServiceVisual id={service.visual} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {isProduct && (
            <div className="animate-rise relative mt-14 lg:mt-16" style={{ animationDelay: "220ms" }}>
              <div className="relative rounded-[16px] border-2 border-ink bg-ink p-3 shadow-nb-lg sm:p-5">
                <div aria-hidden="true" className="absolute inset-0 rounded-[20px] bg-grid-light" />
                <div className="relative">
                  <ServiceVisual id={service.visual} variant="full" />
                </div>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* 2. Overview --------------------------------------------------- */}
      <Section aria-labelledby="overview-title" className="border-b-2 border-ink bg-cream">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-eyebrow text-red">Overview</p>
              <h2 id="overview-title" className="mt-5 text-[clamp(2.2rem,1.2rem+2.9vw,3.9rem)] leading-[0.98] tracking-[-0.035em] text-ink [overflow-wrap:anywhere]">
                {service.overview.title}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <div className="space-y-5 text-lead text-muted">
                {service.overview.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
              <div className={cn("mt-10 rounded-[16px] border-2 border-ink p-6 shadow-nb", theme.soft)}>
                <h3 className="text-xl tracking-[-0.03em] text-ink">What&rsquo;s included</h3>
                <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {service.capabilities.map((c) => (
                    <li key={c} className="flex items-start gap-2.5 font-bold text-ink">
                      <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-cream">
                        <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Problems --------------------------------------------------- */}
      <Section aria-labelledby="problems-title" className="border-b-2 border-ink bg-paper">
        <Container>
          <SectionHeading id="problems-title" eyebrow="The problem" title="What this solves." layout="stacked" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {service.problems.map((p) => (
              <div key={p.title} className="rounded-[16px] border-2 border-ink bg-cream p-7 shadow-nb">
                <span className="grid size-10 place-items-center rounded-full border-2 border-ink bg-red text-white">
                  <X className="size-4" strokeWidth={3.5} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl leading-tight tracking-[-0.03em] text-ink">{p.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Features --------------------------------------------------- */}
      <Section aria-labelledby="features-title" className="border-b-2 border-ink">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <SectionHeading
            id="features-title"
            eyebrow="Features"
            title="Key features."
            accent={isProduct ? `What ${service.name} does.` : "Everything that’s included."}
            accentTone={tone === "yellow" ? "blue" : tone}
          />
          <div
            className={cn(
              "mt-12 grid gap-5 sm:grid-cols-2",
              service.features.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-2",
            )}
          >
            {service.features.map((f) => (
              <div
                key={f.title}
                className="rounded-[16px] border-2 border-ink bg-cream p-6 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md"
              >
                <span className={cn("grid size-11 place-items-center rounded-[11px] border-2 border-ink", theme.fill)}>
                  <Icon name={f.icon} className="size-5" />
                </span>
                <h3 className="mt-5 text-xl leading-tight tracking-[-0.03em] text-ink">{f.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 5. How it works ----------------------------------------------- */}
      <Section id="how-it-works" aria-labelledby="how-title" className="border-b-2 border-ink bg-paper">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <SectionHeading id="how-title" eyebrow="Process" title="How it works." layout="stacked" />
          <Steps steps={service.steps} tone={service.category} className="mt-14" />
        </Container>
      </Section>

      {/* 6. Benefits --------------------------------------------------- */}
      <Section aria-labelledby="benefits-title" className="border-b-2 border-ink bg-cream">
        <Container>
          <SectionHeading id="benefits-title" eyebrow="Benefits" title="What you get." layout="stacked" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {service.benefits.map((b, i) => (
              <div key={b.title} className="overflow-hidden rounded-[16px] border-2 border-ink bg-paper shadow-nb">
                <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", i === 0 ? theme.dot : i === 1 ? "bg-yellow" : "bg-ink")} />
                <div className="p-6 sm:p-7">
                  <h3 className="text-[1.35rem] leading-[1.12] tracking-[-0.03em] text-ink">{b.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 7. Visual demonstration -------------------------------------- */}
      <Section aria-labelledby="demo-title">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <div className="relative overflow-hidden rounded-[16px] border-2 border-ink bg-ink shadow-nb-lg">
            <div aria-hidden="true" className="absolute inset-0 bg-grid-light" />
            <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
              <div className="lg:col-span-4">
                <p className="text-eyebrow text-yellow">See it</p>
                <h2 id="demo-title" className="mt-4 text-h3 text-white">
                  {service.demo.title}
                </h2>
                <p className="mt-4 leading-relaxed text-white/85">{service.demo.body}</p>
                <ul className="mt-6 space-y-3">
                  {service.demo.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 font-bold text-white">
                      <span className={cn("grid size-6 place-items-center rounded-full border-2 border-cream", theme.fill)}>
                        <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <p className="mt-8 text-xs text-white/70">Interface shown for illustration.</p>
              </div>
              <div className="lg:col-span-8">
                {isProduct ? (
                  <div className="mx-auto max-w-md">
                    <ServiceVisual id={service.visual} variant="card" />
                  </div>
                ) : (
                  <ServiceVisual id={service.visual} variant="full" />
                )}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Pricing ------------------------------------------------------ */}
      <Section id="pricing" aria-labelledby="pricing-title" className="border-b-2 border-ink bg-cream">
        <Container>
          <SectionHeading
            id="pricing-title"
            eyebrow="Pricing"
            title={service.pricing ? "Plans and prices." : "Pricing."}
            description={
              service.pricing
                ? `Choose a plan below.${startingPrice(service.pricing) !== undefined ? ` Plans start at ${formatPrice(startingPrice(service.pricing)!)}.` : ""}`
                : undefined
            }
          />
          <PricingPlans service={service} className="mt-12" />
        </Container>
      </Section>

      {/* 8. FAQ -------------------------------------------------------- */}
      <Section aria-labelledby="faq-title" className="border-y-2 border-ink bg-cream">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-eyebrow text-red">FAQ</p>
              <h2 id="faq-title" className="mt-5 text-h2 text-ink">
                Questions,
                <br />
                <em className="text-blue">answered.</em>
              </h2>
              <p className="mt-5 text-muted">
                Something else on your mind?{" "}
                <Link
                  href={`/contact?service=${service.slug}`}
                  className="font-extrabold text-ink underline decoration-red decoration-2 underline-offset-4"
                >
                  Ask us directly
                </Link>
                .
              </p>
            </div>
            <div className="lg:col-span-8">
              <FAQ items={service.faqs} />
            </div>
          </div>
        </Container>
      </Section>

      {/* 9. Get started / payment ------------------------------------- */}
      <section className="relative isolate pt-20 md:pt-28" aria-label={`Get started with ${service.name}`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <PaymentCTA serviceKey={service.key} hasPricing={Boolean(service.pricing)} />
        </Container>
      </section>

      {/* 10. Related + final CTA -------------------------------------- */}
      <Section aria-labelledby="related-title">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
        <Container>
          <div className="flex items-end justify-between gap-6">
            <h2 id="related-title" className="text-h3 text-ink">
              Related solutions
            </h2>
            <Link
              href="/solutions"
              className="hidden shrink-0 items-center gap-1.5 text-[0.9rem] font-extrabold text-ink hover:underline sm:inline-flex"
            >
              All solutions <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((r) => {
              const t = categoryTheme[r.category];
              return (
                <li key={r.slug}>
                  <Link
                    href={`/services/${r.slug}`}
                    className="group flex h-full flex-col rounded-[16px] border-2 border-ink bg-cream p-6 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md"
                  >
                    <span className="flex items-center gap-3">
                      <span className={cn("grid size-10 place-items-center rounded-[10px] border-2 border-ink", t.fill)}>
                        <Icon name={r.icon} className="size-4" />
                      </span>
                      <span className="font-display text-lg leading-tight tracking-[-0.03em] text-ink">{r.name}</span>
                    </span>
                    <span className="mt-3 text-sm leading-relaxed text-muted">{r.summary}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[0.9rem] font-extrabold text-ink">
                      Explore
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={3} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      <FinalCTA
        tone="light"
        title={isProduct ? `See ${service.name} in action.` : "Not sure this is the right fit?"}
        description={
          isProduct
            ? "Tell us about your setup and we’ll walk you through the product."
            : "Tell us what you’re building. We’ll recommend the right mix of services and products."
        }
        primary={{ label: "Contact Us", href: `/contact?service=${service.slug}` }}
        secondary={{ label: "Explore Solutions", href: "/solutions" }}
      />
    </>
  );
}
