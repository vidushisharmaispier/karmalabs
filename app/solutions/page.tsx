import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { categories, categoryTheme } from "@/data/categories";
import { getServicesByCategory } from "@/data/services";
import { Container, Section } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard } from "@/components/services/service-card";
import { ProductCard } from "@/components/products/product-card";
import { CategoryArt } from "@/components/home/category-art";
import { ServiceVisual } from "@/components/mockups/service-visual";
import { Ecosystem } from "@/components/home/ecosystem";
import { FinalCTA } from "@/components/home/final-cta";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Community marketing, intelligence and research, and automation: every Karma Labs service and product in one place.",
};

/* Telegram channel intelligence is delivered through TG-Ads Extension. */
function ChannelIntelligenceTile() {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border-2 border-ink bg-cream shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-[6px_6px_0_0_#111315]">
      <div className="relative h-[272px] overflow-hidden border-b-2 border-ink bg-blue">
        <div aria-hidden="true" className="absolute inset-0 bg-grid-light" />
        <div className="relative px-5 pt-6 [mask-image:linear-gradient(to_bottom,#000_78%,transparent)] sm:px-7">
          <ServiceVisual id="ext-popup" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <span className="text-eyebrow text-blue">Intelligence &amp; Research</span>
        <h3 className="mt-4 text-[1.55rem] leading-[1.08] tracking-[-0.035em] text-ink">
          <Link href="/services/tg-ads-extension" className="after:absolute after:inset-0 after:content-['']">
            Telegram Channel Intelligence
          </Link>
        </h3>
        <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted">
          Deep channel search, bulk extraction and monitoring for Telegram Ads targeting, delivered through TG-Ads Extension.
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-[0.9rem] font-extrabold text-ink">
          Explore TG-Ads Extension
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        kicker="Solutions"
        title="Solutions for every stage"
        accent="of community‑led growth."
        description="Build visibility where your customers talk, understand what they say, and automate the work that repeats. Start with one solution or combine all three."
        actions={
          <>
            <ButtonLink href="/contact" size="lg" arrow>
              Get started
            </ButtonLink>
            <ButtonLink href="#community" variant="secondary" size="lg">
              Browse solutions
            </ButtonLink>
          </>
        }
      >
        {/* Category jump links */}
        <nav aria-label="Solution categories" className="mt-14 grid gap-4 md:grid-cols-3">
          {categories.map((c) => {
            const theme = categoryTheme[c.id];
            return (
              <a
                key={c.id}
                href={`#${c.anchor}`}
                className={cn(
                  "group flex items-center justify-between gap-4 rounded-[18px] border-2 border-ink px-5 py-4 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md",
                  theme.fill,
                )}
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-7 min-w-9 place-items-center rounded-[7px] border-2 border-ink bg-cream px-1.5 font-mono text-xs font-bold text-ink">
                    {c.number}
                  </span>
                  <span className="font-display tracking-[-0.02em]">{c.name}</span>
                </span>
                <ArrowDown className="size-5 transition-transform group-hover:translate-y-0.5" strokeWidth={2.75} aria-hidden="true" />
              </a>
            );
          })}
        </nav>
      </PageHero>

      {categories.map((c, index) => {
        const theme = categoryTheme[c.id];
        const items = getServicesByCategory(c.id);
        const extras = c.items.filter((i) => !items.some((s) => s.name === i.label));
        return (
          <Section
            key={c.id}
            id={c.anchor}
            aria-labelledby={`${c.anchor}-title`}
            className={cn("scroll-mt-16 border-b-2 border-ink", index % 2 === 1 ? "bg-cream" : "bg-paper")}
          >
            <Container>
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className={cn("inline-grid h-9 min-w-11 place-items-center rounded-full border-2 border-ink px-2 font-display text-sm shadow-nb-sm", theme.fill)}>
                    {c.number}
                  </span>
                  <h2 id={`${c.anchor}-title`} className="mt-5 text-h2 text-ink">
                    {c.name}
                  </h2>
                  <p className="mt-4 max-w-lg text-lead text-muted">{c.tagline}</p>
                  {extras.length > 0 && (
                    <div className="mt-7">
                      <p className={cn("text-eyebrow", theme.text)}>Also covered</p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {extras.map((e) => (
                          <li key={e.label}>
                            <Link
                              href={`/services/${e.slug}`}
                              className="inline-flex h-9 items-center gap-2 rounded-full border-2 border-ink bg-cream px-3.5 text-sm font-bold text-ink transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-nb-sm"
                            >
                              <span className={cn("size-2.5 rotate-45 border-[1.5px] border-ink", theme.fill)} aria-hidden="true" />
                              {e.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className={cn("h-48 overflow-hidden rounded-[var(--radius-card)] border-2 border-ink shadow-nb sm:h-56 lg:col-span-6", theme.soft)}>
                  <CategoryArt id={c.id} />
                </div>
              </div>

              <div className={cn("mt-12 grid gap-6 md:grid-cols-2", items.length >= 3 && "lg:grid-cols-3")}>
                {items.map((s) =>
                  s.kind === "product" ? <ProductCard key={s.slug} product={s} /> : <ServiceCard key={s.slug} service={s} />,
                )}
                {c.id === "intelligence" && <ChannelIntelligenceTile />}
              </div>
            </Container>
          </Section>
        );
      })}

      <Ecosystem />
      <FinalCTA />
    </>
  );
}
