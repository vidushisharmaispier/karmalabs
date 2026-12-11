"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { categories, categoryTheme } from "@/data/categories";
import type { CategoryId } from "@/data/services";
import { Container, Section } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

const ROLES: Record<CategoryId, { verb: string; detail: string }> = {
  community: {
    verb: "Creates visibility",
    detail: "Useful participation on Reddit, Quora and extension marketplaces puts your brand in front of people who are already looking.",
  },
  intelligence: {
    verb: "Turns talk into decisions",
    detail: "Subreddit, competitor, keyword and channel research shows what to say, where to say it and which channels to target.",
  },
  automation: {
    verb: "Scales what works",
    detail: "TG-Ads, TG-Warmup and TG-Ads Extension take the repeatable parts of execution and run them as software.",
  },
};

function Connector({ lit }: { lit: boolean }) {
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center py-2 lg:w-14 lg:py-0 xl:w-16">
      <div className="h-8 w-[3px] bg-ink lg:h-[3px] lg:w-full" />
      <span
        className={cn(
          "absolute grid size-9 place-items-center rounded-full border-2 border-ink transition-colors duration-200 max-lg:rotate-90",
          lit ? "bg-yellow" : "bg-cream",
        )}
      >
        <ArrowRight className="size-4 text-ink" strokeWidth={3} />
      </span>
    </div>
  );
}

export function Ecosystem() {
  const [focus, setFocus] = useState<CategoryId | null>(null);

  return (
    <Section id="ecosystem" aria-labelledby="ecosystem-title" className="border-b-2 border-ink bg-cream">
      <Container>
        <SectionHeading
          id="ecosystem-title"
          eyebrow="04 / Our ecosystem"
          title="Three layers."
          accent="Each one feeds the next."
          description="Community marketing creates visibility and conversation. Intelligence turns that conversation into decisions. Automation scales what works, and the results inform the next cycle."
        />

        <div className="relative mt-14">
          <div className="relative flex flex-col lg:flex-row lg:items-stretch" onMouseLeave={() => setFocus(null)}>
            {categories.map((c, i) => {
              const theme = categoryTheme[c.id];
              const role = ROLES[c.id];
              const isFocus = focus === c.id;
              const uniqueItems = c.items.filter(
                (item, idx, arr) => arr.findIndex((x) => x.label === item.label) === idx,
              );
              return (
                <div key={c.id} className="contents">
                  {i > 0 && <Connector lit={focus === null || isFocus || focus === categories[i - 1].id} />}
                  <div
                    onMouseEnter={() => setFocus(c.id)}
                    onFocus={() => setFocus(c.id)}
                    onBlur={() => setFocus(null)}
                    className={cn(
                      "relative flex-1 overflow-hidden rounded-[18px] border-2 border-ink bg-paper transition-[translate,box-shadow] duration-150",
                      isFocus ? "-translate-x-0.5 -translate-y-0.5 shadow-nb-md" : "shadow-nb",
                    )}
                  >
                    <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />
                    <div className="border-b-2 border-ink/10 p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className={cn("grid size-9 place-items-center rounded-full border-2 border-ink font-display text-xs", theme.fill)}>
                          {c.number}
                        </span>
                        <span className={cn("text-eyebrow", theme.text)}>{role.verb}</span>
                      </div>
                      <h3 className="mt-5 text-[1.45rem] leading-[1.1] tracking-[-0.03em] text-ink">
                        <Link href={`/solutions#${c.anchor}`} className="rounded-sm hover:underline hover:decoration-2 hover:underline-offset-4">
                          {c.name}
                        </Link>
                      </h3>
                    </div>
                    <div className="p-5 sm:p-6">
                      <p className="text-[1rem] font-medium leading-relaxed text-muted">{role.detail}</p>
                      <ul className="mt-5 space-y-1.5">
                        {uniqueItems.map((item) => (
                          <li key={item.label}>
                            <Link
                              href={`/services/${item.slug}`}
                              className="flex items-center gap-2.5 rounded-[10px] border-2 border-transparent px-2 py-1.5 text-[0.9375rem] font-extrabold text-ink transition-colors hover:border-ink hover:bg-paper"
                            >
                              <span className={cn("size-3.5 shrink-0 rotate-45 border-[2.5px] border-ink", theme.dot)} aria-hidden="true" />
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Feedback loop */}
          <div className="relative mt-6 hidden lg:block" aria-hidden="true">
            <div className="mx-[16%] h-12 rounded-b-[24px] border-x-2 border-b-2 border-dashed border-ink/50" />
            <span className="text-eyebrow absolute left-1/2 top-12 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border-2 border-ink bg-yellow px-4 py-2 text-ink shadow-nb-sm">
              <RotateCcw className="size-4" strokeWidth={3} />
              Results inform the next cycle
            </span>
          </div>
          <p className="relative mt-8 flex justify-center lg:hidden">
            <span className="text-eyebrow inline-flex items-center gap-2 rounded-full border-2 border-ink bg-yellow px-4 py-2 text-ink shadow-nb-sm">
              <RotateCcw className="size-4" strokeWidth={3} aria-hidden="true" />
              Results inform the next cycle
            </span>
          </p>
        </div>
      </Container>
    </Section>
  );
}
