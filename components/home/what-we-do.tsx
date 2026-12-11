import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, categoryTheme } from "@/data/categories";
import type { CategoryId } from "@/data/services";
import { Container, Section } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const PILLAR_ICON: Record<CategoryId, IconName> = {
  community: "messages",
  intelligence: "brain",
  automation: "workflow",
};

/** Three saturated pillar cards, like the original site's service grid. */
export function WhatWeDo() {
  return (
    <Section id="what-we-do" aria-labelledby="what-we-do-title" className="border-b-2 border-ink bg-cream">
      <Container>
        <SectionHeading
          id="what-we-do-title"
          eyebrow="01 / What we do"
          title="One Ecosystem."
          accent="Multiple Growth Solutions."
          description="From community marketing to intelligence and automation, we provide solutions designed for modern digital businesses."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {categories.map((c) => {
            const theme = categoryTheme[c.id];
            // Deduplicate items that point at the same page
            const seen = new Set<string>();
            return (
              <article
                key={c.id}
                className="group relative flex flex-col overflow-hidden rounded-[18px] border-2 border-ink bg-paper shadow-nb transition-[translate,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md"
              >
                <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />
                <div className="flex flex-1 flex-col p-7 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className={cn("grid size-14 place-items-center rounded-[14px] border-2 border-ink shadow-nb-sm", theme.fill)}>
                    <Icon name={PILLAR_ICON[c.id]} className="size-6" strokeWidth={2.25} />
                  </span>
                  <span className="font-display text-[2rem] leading-none text-ink/15">{c.number}</span>
                </div>

                <h3 className="mt-8 text-[clamp(1.45rem,1.25rem+0.6vw,1.75rem)] leading-[1.08] tracking-[-0.03em] text-ink">{c.name}</h3>
                <p className="mt-3 text-[1rem] leading-relaxed text-muted">{c.tagline}</p>

                <ul className="mt-6 space-y-0.5 border-t-2 border-ink/10 pt-5 text-ink">
                  {c.items
                    .filter((item) => (seen.has(item.label) ? false : (seen.add(item.label), true)))
                    .map((item) => (
                      <li key={item.label}>
                        <Link
                          href={`/services/${item.slug}`}
                          className="group/item flex items-center gap-2 py-1 text-[0.9375rem] font-bold underline-offset-4 hover:underline hover:decoration-2"
                        >
                          <span aria-hidden="true" className={theme.text}>↳</span>
                          {item.label}
                        </Link>
                      </li>
                    ))}
                </ul>

                <Link
                  href={`/solutions#${c.anchor}`}
                  className="mt-auto inline-flex items-center gap-1.5 self-start pt-8 text-[0.9375rem] font-extrabold text-ink underline decoration-2 underline-offset-[5px] hover:decoration-red"
                >
                  Explore {c.short.toLowerCase()}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.75} aria-hidden="true" />
                </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
