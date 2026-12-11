"use client";

import { m } from "framer-motion";
import type { CategoryId } from "@/data/services";
import { categoryTheme } from "@/data/categories";
import { Container, Section } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

export const DEFAULT_PROCESS = [
  { title: "Discover", body: "Understand your goals and requirements." },
  { title: "Research", body: "Identify opportunities, audiences, and competitors." },
  { title: "Execute", body: "Deploy the appropriate service or technology solution." },
  { title: "Optimize", body: "Review results and improve the workflow." },
];

const STEP_FILLS = ["bg-red text-white", "bg-blue text-white", "bg-yellow text-ink", "bg-ink text-white"];

/** A numbered, connected sequence of cards. Used on the homepage, About and every service page. */
export function Steps({
  steps,
  tone,
  className,
}: {
  steps: { title: string; body: string }[];
  /** Colour every marker in one pillar's colour; otherwise each step gets its own. */
  tone?: CategoryId;
  className?: string;
}) {
  return (
    <ol className={cn("relative grid gap-5 md:grid-cols-2 lg:grid-cols-4", className)}>
      {/* Track behind the cards */}
      <m.div
        aria-hidden="true"
        className="absolute left-0 right-0 top-[49px] hidden h-[2px] origin-left bg-ink lg:block"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
      />
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={cn(
            "relative min-h-[220px] rounded-[18px] border-2 border-ink bg-cream p-6 shadow-nb transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-nb-md sm:p-7",
          )}
        >
          <span
            className={cn(
              "grid size-11 place-items-center rounded-full border-2 border-ink font-display text-sm",
              tone ? categoryTheme[tone].fill : STEP_FILLS[i % STEP_FILLS.length],
            )}
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-8 text-[1.4rem] leading-[1.1] tracking-[-0.03em] text-ink">{s.title}</h3>
          <p className="mt-2.5 text-[0.97rem] leading-relaxed text-muted">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Process() {
  return (
    <Section aria-labelledby="process-title" className="border-b-2 border-ink bg-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
      <Container>
        <SectionHeading
          id="process-title"
          eyebrow="05 / Process"
          title="How we work."
          accent="Research first, then build."
          description="The same four steps behind every engagement, whether it’s a Reddit campaign or a software rollout."
        />
        <Steps steps={DEFAULT_PROCESS} className="mt-14" />
      </Container>
    </Section>
  );
}
