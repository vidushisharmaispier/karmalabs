"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, Chip, Line, MockWindow } from "./primitives";

const STRUCTURE = ["Answers the question", "Shares real experience", "Mentions brand where relevant"];

const QUESTIONS = [
  { q: "Best tools for onboarding remote hires?", intent: "High" },
  { q: "How long should onboarding take?", intent: "Medium" },
  { q: "What do new employees need in week one?", intent: "High" },
];

export function QnaVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const full = variant === "full";

  const answer = (
    <div className="rounded-[10px] border-2 border-ink bg-cream p-3.5">
      <div className="text-[11px] font-medium text-muted">Asked in Remote Work</div>
      <p className="mt-1 text-[13.5px] font-extrabold leading-snug tracking-[-0.015em] text-ink">
        What&rsquo;s the best way to onboard remote employees?
      </p>
      <div className="mt-3 flex items-center gap-2">
        <Avatar tone="blue" label="J" />
        <div className="leading-tight">
          <div className="text-[11.5px] font-bold text-ink">Jordan Lee</div>
          <div className="text-[10.5px] text-muted">Head of People at Your Brand</div>
        </div>
      </div>
      <p className="mt-2.5 text-[12px] leading-relaxed text-ink">
        Start before day one. The teams that onboard well ship equipment and a 30-day plan before the start date, so the first week is spent meeting people, not waiting on access.
      </p>
      <div className="mt-2.5 space-y-1.5">
        <Line className="w-[94%]" />
        <Line className="w-[80%]" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {STRUCTURE.map((s, i) => (
          <m.span
            key={s}
            initial={{ opacity: 0, y: 4 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 0.4 + i * 0.15, duration: 0.35 }}
          >
            <Chip tone={i === 2 ? "yellow" : "ready"}>
              <Check className="size-3" strokeWidth={3} />
              {s}
            </Chip>
          </m.span>
        ))}
      </div>
    </div>
  );

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="Answer studio"
        tone="yellow"
        status={<Chip tone="yellow">High intent</Chip>}
        bodyClassName={cn("bg-paper", full && "grid gap-3 p-5 sm:grid-cols-[1.5fr_1fr]")}
      >
        {answer}
        {full && (
          <div className="rounded-[10px] border-2 border-ink bg-cream p-3">
            <div className="mb-2.5 text-[11px] font-bold text-ink">Question research</div>
            <ul className="space-y-2">
              {QUESTIONS.map((item, i) => (
                <m.li
                  key={item.q}
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : undefined}
                  transition={{ delay: 0.2 + i * 0.12 }}
                  className="rounded-[8px] border-[1.5px] border-ink bg-paper p-2.5"
                >
                  <div className="text-[11.5px] font-medium leading-snug text-ink">{item.q}</div>
                  <div className="mt-1.5">
                    <Chip tone={item.intent === "High" ? "blue" : "neutral"}>{item.intent} intent</Chip>
                  </div>
                </m.li>
              ))}
            </ul>
          </div>
        )}
      </MockWindow>
    </div>
  );
}
