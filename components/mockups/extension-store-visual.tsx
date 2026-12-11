"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Chip, MockWindow, Track } from "./primitives";

const RESULTS = [
  { name: "TabNest", note: "Groups and saves tabs", color: "bg-coral", you: false },
  { name: "Your extension", note: "Smart tab manager", color: "bg-red", you: true },
  { name: "Tidy Tabs", note: "Close duplicate tabs", color: "bg-blue", you: false },
];

const KEYWORDS = [
  { term: "tab manager", relevance: 92, competition: 78 },
  { term: "save tabs for later", relevance: 81, competition: 41 },
  { term: "tab groups chrome", relevance: 74, competition: 55 },
  { term: "reduce browser memory", relevance: 63, competition: 29 },
];

function Meter({ value, tone, active, delay }: { value: number; tone: "red" | "yellow"; active: boolean; delay: number }) {
  return (
    <Track className="h-2.5">
      <m.div
        className={cn("h-full border-r-[1.5px] border-ink", tone === "red" ? "bg-red" : "bg-yellow")}
        initial={{ width: 0 }}
        animate={active ? { width: `${value}%` } : undefined}
        transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </Track>
  );
}

export function ExtensionStoreVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const full = variant === "full";

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="Extension research"
        tone="yellow"
        status={<Chip>Keyword map</Chip>}
        bodyClassName={cn("space-y-3", full && "p-5")}
      >
        <div className="flex h-9 items-center gap-2 rounded-[8px] border-2 border-ink bg-cream px-3">
          <Search className="size-3.5 text-ink" strokeWidth={2.25} />
          <span className="text-[12px] font-medium text-ink">tab manager</span>
          <span className="ml-auto font-mono text-[10px] text-muted">store search</span>
        </div>

        <ul className="space-y-1.5">
          {RESULTS.map((r, i) => (
            <m.li
              key={r.name}
              initial={{ opacity: 0, x: -6 }}
              animate={inView ? { opacity: 1, x: 0 } : undefined}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.45 }}
              className={cn(
                "flex items-center gap-3 rounded-[8px] border-2 px-2.5 py-2",
                r.you ? "border-ink bg-red-soft shadow-nb-sm" : "border-transparent bg-paper",
              )}
            >
              <span className={cn("size-7 shrink-0 rounded-[6px] border-[1.5px] border-ink", r.color)} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold text-ink">{r.name}</div>
                <div className="truncate text-[10.5px] text-muted">{r.note}</div>
              </div>
              {r.you ? (
                <Chip tone="yellow">Opportunity</Chip>
              ) : (
                <span className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-ink">
                  <Star className="size-3 fill-yellow" strokeWidth={2} /> 4.{6 - i}
                </span>
              )}
            </m.li>
          ))}
        </ul>

        {full && (
          <div className="rounded-[10px] border-2 border-ink bg-paper p-3">
            <div className="mb-2 grid grid-cols-[minmax(0,1.4fr)_1fr_1fr] gap-3 text-[10.5px] font-bold text-ink">
              <span>Keyword</span>
              <span>Relevance</span>
              <span>Competition</span>
            </div>
            <div className="space-y-2.5">
              {KEYWORDS.map((k, i) => (
                <div key={k.term} className="grid grid-cols-[minmax(0,1.4fr)_1fr_1fr] items-center gap-3">
                  <span className="truncate text-[11.5px] font-medium text-ink">{k.term}</span>
                  <Meter value={k.relevance} tone="red" active={inView} delay={0.3 + i * 0.08} />
                  <Meter value={k.competition} tone="yellow" active={inView} delay={0.35 + i * 0.08} />
                </div>
              ))}
            </div>
          </div>
        )}
      </MockWindow>
    </div>
  );
}
