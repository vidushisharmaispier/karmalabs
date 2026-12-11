import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { products, productsIntro } from "@/data/products";
import { SERVICE_LINKS } from "@/lib/constants";
import { Container, Section } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ServiceVisual } from "@/components/mockups/service-visual";
import { PaymentButton } from "@/components/services/payment-cta";
import { FinalCTA } from "@/components/home/final-cta";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Products",
  description:
    "TG-Ads, TG-Warmup and TG-Ads Extension: Karma Labs software for Telegram advertising operations.",
};

const PRINCIPLES = [
  {
    title: "One job per product",
    body: "Each product focuses on a single operational task: funding campaigns, preparing accounts or researching channels.",
    bg: "bg-red-soft",
  },
  {
    title: "Automation where work repeats",
    body: "Payments, top-ups, warmup routines and channel research are automated. Strategy and creative stay with your team.",
    bg: "bg-blue-soft",
  },
  {
    title: "Works alongside our services",
    body: "Use the products on their own, or combine them with our research and community services.",
    bg: "bg-yellow-soft",
  },
];

export default function ProductsPage() {
  return (
    <>
      <PageHero
        kicker="Products"
        title="Software for Telegram"
        accent="advertising operations."
        description={productsIntro.text}
        actions={
          <>
            <ButtonLink href="/contact?intent=demo" size="lg" arrow>
              Request a walkthrough
            </ButtonLink>
            <ButtonLink href="#tg-ads" variant="secondary" size="lg">
              Explore products
            </ButtonLink>
          </>
        }
      >
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug}>
              <a
                href={`#${p.slug}`}
                className="group flex items-center gap-3.5 rounded-[14px] border-2 border-ink bg-cream p-4 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-yellow">
                  <Icon name={p.icon} className="size-5 text-ink" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display tracking-[-0.02em] text-ink">{p.name}</span>
                  <span className="text-eyebrow mt-1 block text-blue">{p.productType}</span>
                </span>
                <ArrowDown className="size-5 text-ink transition-transform group-hover:translate-y-0.5" strokeWidth={2.75} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      {products.map((p, i) => {
        const reversed = i % 2 === 1;
        return (
          <Section
            key={p.slug}
            id={p.slug}
            aria-labelledby={`${p.slug}-title`}
            className={cn("scroll-mt-16 border-b-2 border-ink", reversed ? "bg-cream" : "bg-paper")}
          >
            <Container>
              <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
                <div className={cn("lg:col-span-5", reversed && "lg:order-2")}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-[11px] border-2 border-ink bg-yellow shadow-nb-sm">
                      <Icon name={p.icon} className="size-5 text-ink" />
                    </span>
                    <span className="text-eyebrow text-blue">{p.productType}</span>
                  </div>
                  <h2 id={`${p.slug}-title`} className="mt-6 text-h2 text-ink">
                    {p.name}
                  </h2>
                  <p className="mt-4 text-lead text-muted">{p.hero.text}</p>
                  <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {p.capabilities.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 font-medium text-ink">
                        <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-yellow">
                          <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
                        </span>
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <PaymentButton serviceKey={p.key} />
                    <Link
                      href={SERVICE_LINKS[p.key].details}
                      className="inline-flex h-11 items-center gap-1.5 px-1 text-[0.9rem] font-extrabold text-ink underline decoration-2 underline-offset-4 hover:decoration-red"
                    >
                      Explore {p.name}
                      <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className={cn("relative lg:col-span-7", reversed && "lg:order-1")}>
                  <div className="relative rotate-[0.5deg] rounded-[16px] border-2 border-ink bg-ink p-3 shadow-nb-lg sm:p-5">
                    <div aria-hidden="true" className="absolute inset-0 rounded-[20px] bg-grid-light" />
                    <div className="relative">
                      <ServiceVisual id={p.visual} variant="full" />
                    </div>
                  </div>
                </div>
              </div>
            </Container>
          </Section>
        );
      })}

      <Section aria-labelledby="principles-title">
        <Container>
          <p className="text-eyebrow text-red">How we build</p>
          <h2 id="principles-title" className="mt-5 max-w-2xl text-h2 text-ink">
            Software designed around the work.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PRINCIPLES.map((b) => (
              <div key={b.title} className={cn("rounded-[var(--radius-card)] border-2 border-ink p-7 shadow-nb", b.bg)}>
                <h3 className="text-xl leading-tight tracking-[-0.03em] text-ink">{b.title}</h3>
                <p className="mt-2.5 font-medium leading-relaxed text-ink/80">{b.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <FinalCTA
        title="Want to see the products in action?"
        description="Tell us about your Telegram advertising setup and we’ll show you how the tools fit."
        primary={{ label: "Request a walkthrough", href: "/contact?intent=demo" }}
        secondary={{ label: "Explore Solutions", href: "/solutions" }}
      />
    </>
  );
}
