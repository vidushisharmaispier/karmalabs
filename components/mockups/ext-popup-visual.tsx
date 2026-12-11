"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { Bell, Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { LabMark } from "@/components/brand/logo";
import { Chip, Line } from "./primitives";

export const CHANNELS = [
  { handle: "@fitlife_daily", name: "Fit Life Daily", subs: "48.2K", selected: true },
  { handle: "@homeworkouts", name: "Home Workouts", subs: "31.7K", selected: true },
  { handle: "@runclub_hq", name: "Run Club HQ", subs: "22.4K", selected: true },
  { handle: "@mealprep_ideas", name: "Meal Prep Ideas", subs: "17.9K", selected: false },
];

export function ExtensionPopup({ inView, rows = 4, className }: { inView: boolean; rows?: number; className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-[12px] border-2 border-ink bg-cream shadow-nb", className)}>
      <div className="flex h-10 items-center gap-2 border-b-2 border-ink bg-blue px-3 text-white">
        <LabMark />
        <span className="text-[12.5px] font-bold text-ink">TG-Ads Extension</span>
        <span className="relative ml-auto text-ink">
          <Bell className="size-4" strokeWidth={2.25} />
          <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full border-[1.5px] border-ink bg-coral" />
        </span>
      </div>
      <div className="space-y-2.5 p-3">
        <div className="flex gap-1 rounded-[8px] border-2 border-ink bg-paper p-0.5 text-[11px] font-bold">
          {["Search", "Lists", "Alerts"].map((t, i) => (
            <span
              key={t}
              className={cn(
                "flex-1 rounded-[5px] py-1 text-center",
                i === 0 ? "bg-ink text-white" : "text-ink",
              )}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex h-8 items-center gap-2 rounded-[8px] border-2 border-ink bg-cream px-2.5">
          <Search className="size-3.5 text-ink" strokeWidth={2.25} />
          <span className="text-[11.5px] font-medium text-ink">fitness</span>
          <span className="ml-auto font-mono text-[10px] text-muted">deep search</span>
        </div>
        <ul className="space-y-1">
          {CHANNELS.slice(0, rows).map((c, i) => (
            <m.li
              key={c.handle}
              initial={{ opacity: 0, y: 4 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.35 }}
              className="flex items-center gap-2.5 rounded-[6px] px-1.5 py-1.5"
            >
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-[4px] border-[1.5px] border-ink",
                  c.selected ? "bg-red text-white" : "bg-cream",
                )}
              >
                {c.selected && <Check className="size-2.5" strokeWidth={4} />}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[11.5px] font-bold text-ink">{c.name}</div>
                <div className="truncate font-mono text-[10px] text-muted">{c.handle}</div>
              </div>
              <span className="font-mono text-[10.5px] tabular-nums text-ink">{c.subs}</span>
            </m.li>
          ))}
        </ul>
        <div className="flex items-center gap-2 border-t-2 border-ink pt-2.5">
          <span className="text-[10.5px] font-medium text-muted">3 selected</span>
          <span className="ml-auto inline-flex h-7 items-center rounded-[6px] border-[1.5px] border-ink bg-cream px-2 text-[10.5px] font-bold text-ink">
            Split ad
          </span>
          <span className="inline-flex h-7 items-center rounded-[6px] border-[1.5px] border-ink bg-red px-2 text-[10.5px] font-bold text-white shadow-nb-sm">
            Extract
          </span>
        </div>
      </div>
    </div>
  );
}

export function ExtPopupVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  if (variant === "card") {
    return (
      <div ref={ref} aria-hidden="true" className="relative mx-auto max-w-[340px] select-none">
        <ExtensionPopup inView={inView} rows={3} />
      </div>
    );
  }

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <div className="overflow-hidden rounded-[12px] border-2 border-ink bg-cream shadow-nb">
        {/* Browser chrome */}
        <div className="flex h-10 items-center gap-3 border-b-2 border-ink bg-paper px-3.5">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-coral" />
            <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-blue" />
            <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-mint" />
          </div>
          <div className="flex h-6 flex-1 items-center rounded-[6px] border-[1.5px] border-ink bg-cream px-2.5 font-mono text-[10.5px] text-muted">
            Telegram Ads dashboard
          </div>
          <span className="grid size-7 place-items-center rounded-[6px] border-[1.5px] border-ink bg-blue text-white">
            <LabMark className="size-4" />
          </span>
        </div>
        {/* Page + popup */}
        <div className="relative grid min-h-[360px] grid-cols-1 gap-4 bg-dots p-4 sm:grid-cols-[1fr_300px] sm:p-5">
          <div className="hidden space-y-3 sm:block">
            <Line className="h-3 w-40 bg-ink/20" />
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-[8px] border-2 border-ink bg-cream" />
              ))}
            </div>
            <div className="space-y-2 rounded-[8px] border-2 border-ink bg-cream p-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Line className="w-24" />
                  <Line className="flex-1" />
                  <Line className="w-10" />
                </div>
              ))}
            </div>
            <m.div
              initial={{ opacity: 0, y: 6 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.9, duration: 0.45 }}
              className="flex items-start gap-2.5 rounded-[8px] border-2 border-ink bg-blue-soft p-3 shadow-nb-sm"
            >
              <Bell className="mt-0.5 size-4 text-ink" strokeWidth={2.25} />
              <div>
                <div className="text-[11.5px] font-bold text-ink">Alert</div>
                <div className="text-[11px] text-ink">Two channels in your list changed their ad settings.</div>
              </div>
              <Chip tone="yellow" className="ml-auto">
                New
              </Chip>
            </m.div>
          </div>
          <ExtensionPopup inView={inView} />
        </div>
      </div>
    </div>
  );
}
