"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { Chip, LiveDot, MockWindow, Track } from "./primitives";

const TOPICS = [
  { label: "Pricing complaints", value: 86, tone: "blue" },
  { label: "Switching from competitors", value: 64, tone: "red" },
  { label: "Missing integrations", value: 52, tone: "blue" },
  { label: "Onboarding friction", value: 38, tone: "blue" },
] as const;

/* Monthly mention counts for one topic (illustrative, 0–100 scale). */
const BARS = [22, 28, 25, 34, 31, 42, 47, 44, 58, 63, 61, 72];

export function IntelVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const full = variant === "full";

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="Reddit Intelligence"
        tone="blue"
        status={
          <span className="inline-flex items-center gap-1.5 font-bold">
            <LiveDot /> 14 subreddits
          </span>
        }
        bodyClassName={cn("space-y-4", full && "p-5")}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-muted">Niche</div>
            <div className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">Project management tools</div>
          </div>
          <Chip tone="yellow">Last 90 days</Chip>
        </div>

        <div className="space-y-2.5">
          {TOPICS.map((t, i) => (
            <div key={t.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <span className="truncate text-[11.5px] font-medium text-ink">{t.label}</span>
              <span className="font-mono text-[10.5px] font-medium tabular-nums text-ink">{t.value}</span>
              <Track className="col-span-2">
                <m.div
                  className={cn("h-full border-r-[1.5px] border-ink", t.tone === "blue" ? "bg-blue" : "bg-red")}
                  initial={{ width: 0 }}
                  animate={inView ? { width: `${t.value}%` } : undefined}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                />
              </Track>
            </div>
          ))}
        </div>

        {full && (
          <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
            <div className="rounded-[10px] border-2 border-ink bg-paper p-3">
              <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-ink">
                <span>Topic: integrations</span>
                <span className="text-muted">Mentions per month</span>
              </div>
              <div className="flex h-24 items-end gap-1.5">
                {BARS.map((h, i) => (
                  <m.span
                    key={i}
                    className={cn(
                      "flex-1 rounded-t-[4px] border-[1.5px] border-ink",
                      i >= BARS.length - 3 ? "bg-blue" : "bg-cream",
                    )}
                    initial={{ height: 0 }}
                    animate={inView ? { height: `${h}%` } : undefined}
                    transition={{ duration: 0.7, delay: 0.3 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-between gap-3 rounded-[10px] border-2 border-ink bg-red-soft p-3 shadow-nb-sm">
              <p className="text-[12px] font-medium leading-relaxed text-ink">
                &ldquo;We switched because the mobile app kept losing tasks we added offline.&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Chip>Competitor A</Chip>
                <Chip tone="yellow">Switching reason</Chip>
              </div>
            </div>
          </div>
        )}
      </MockWindow>
    </div>
  );
}
