"use client";

import { useRef } from "react";
import { AnimatePresence, m, useInView } from "framer-motion";
import { Check, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Chip, LiveDot, MockWindow } from "./primitives";
import { useCycle } from "./use-cycle";

export const TG_ADS_STEPS = [
  { label: "Payment received", detail: "Invoice 1043" },
  { label: "Matched to ad account", detail: "Account 07" },
  { label: "Budget top-up sent", detail: "Telegram Ads" },
  { label: "Balance updated", detail: "Campaign live" },
];

const LEDGER = [
  { id: "1043", account: "Account 07", status: "Topped up" },
  { id: "1042", account: "Account 03", status: "Topped up" },
  { id: "1041", account: "Account 11", status: "Topped up" },
];

export function WorkflowSteps({ step, compact = false }: { step: number; compact?: boolean }) {
  return (
    <ol className={cn("relative", compact ? "space-y-2" : "space-y-2.5")}>
      {TG_ADS_STEPS.map((s, i) => {
        const state = i < step ? "done" : i === step ? "active" : "idle";
        return (
          <li key={s.label} className="relative flex items-center gap-3">
            {i < TG_ADS_STEPS.length - 1 && (
              <span
                className={cn(
                  "absolute left-[11px] top-6 h-[calc(100%-8px)] w-[2px]",
                  i < step ? "bg-ink" : "bg-ink/15",
                )}
              />
            )}
            <span
              className={cn(
                "relative grid size-[24px] shrink-0 place-items-center rounded-full border-2 border-ink transition-colors duration-300",
                state === "done" && "bg-mint text-ink",
                state === "active" && "bg-yellow text-ink",
                state === "idle" && "bg-cream text-ink/40",
              )}
            >
              {state === "done" ? (
                <Check className="size-3" strokeWidth={3.25} />
              ) : state === "active" ? (
                <LoaderCircle className="size-3 animate-spin motion-reduce:animate-none" strokeWidth={3} />
              ) : (
                <span className="size-1 rounded-full bg-current" />
              )}
            </span>
            <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
              <span
                className={cn(
                  "truncate text-[12px] font-bold transition-colors duration-300",
                  state === "idle" ? "text-ink/45" : "text-ink",
                )}
              >
                {s.label}
              </span>
              {!compact && <span className="shrink-0 font-mono text-[10.5px] text-muted">{s.detail}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function TgAdsVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const step = useCycle(TG_ADS_STEPS.length, inView);
  const full = variant === "full";
  const complete = step >= TG_ADS_STEPS.length;

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="TG-Ads"
        tone="yellow"
        status={
          <span className="inline-flex items-center gap-1.5 font-bold">
            <LiveDot /> Automation on
          </span>
        }
        bodyClassName={cn(full ? "grid gap-4 p-5 sm:grid-cols-[1.1fr_1fr]" : "space-y-3")}
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-ink">Top-up workflow</span>
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={complete ? "done" : "running"}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.2 }}
              >
                {complete ? <Chip tone="ready">Completed</Chip> : <Chip tone="yellow">Running</Chip>}
              </m.span>
            </AnimatePresence>
          </div>
          <WorkflowSteps step={step} />
        </div>

        {full && (
          <div className="space-y-3">
            <div className="rounded-[10px] border-2 border-ink bg-paper p-3">
              <div className="text-[11px] font-medium text-muted">Ad account balance</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[22px] font-extrabold tabular-nums tracking-[-0.03em] text-ink">
                  {complete ? "1,250" : "750"}
                </span>
                <span className="font-mono text-[11px] text-ink">TON</span>
              </div>
              <div className="mt-2.5 flex h-10 items-end gap-1">
                {[30, 42, 38, 55, 48, 62, 58, 70, 66, complete ? 92 : 60].map((h, i) => (
                  <span
                    key={i}
                    className={cn(
                      "flex-1 rounded-t-[3px] border-[1.5px] border-ink transition-[height] duration-700",
                      i === 9 ? "bg-yellow" : "bg-cream",
                    )}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-[10px] border-2 border-ink bg-cream p-3">
              <div className="mb-2 text-[11px] font-bold text-ink">Recent payments</div>
              <ul className="space-y-1.5">
                {LEDGER.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="font-medium text-ink">Invoice {row.id}</span>
                    <span className="text-muted">{row.account}</span>
                    <Chip tone="ready">{row.status}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </MockWindow>
    </div>
  );
}
