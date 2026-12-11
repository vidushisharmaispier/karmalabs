"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar, Chip, LiveDot, MockWindow, Track } from "./primitives";

type Status = "Ready" | "Warming" | "Queued";

const ACCOUNTS: { name: string; group: string; progress: number; status: Status }[] = [
  { name: "Account 01", group: "Group A", progress: 100, status: "Ready" },
  { name: "Account 02", group: "Group A", progress: 82, status: "Warming" },
  { name: "Account 03", group: "Group A", progress: 64, status: "Warming" },
  { name: "Account 04", group: "Group B", progress: 41, status: "Warming" },
  { name: "Account 05", group: "Group B", progress: 18, status: "Warming" },
  { name: "Account 06", group: "Group B", progress: 0, status: "Queued" },
];

const statusTone = { Ready: "ready", Warming: "yellow", Queued: "neutral" } as const;

export function WarmupVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const full = variant === "full";
  const rows = full ? ACCOUNTS : ACCOUNTS.slice(0, 4);

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="TG-Warmup"
        tone="yellow"
        status={
          <span className="inline-flex items-center gap-1.5 font-bold">
            <LiveDot /> Routine running
          </span>
        }
        bodyClassName={cn("space-y-3", full && "p-5")}
      >
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Ready", value: 12, bg: "bg-mint" },
            { label: "Warming", value: 28, bg: "bg-yellow" },
            { label: "Queued", value: 8, bg: "bg-cream" },
          ].map((s) => (
            <div key={s.label} className={cn("rounded-[8px] border-2 border-ink px-2.5 py-2", s.bg)}>
              <div className="text-[10.5px] font-bold text-ink">{s.label}</div>
              <div className="text-[18px] font-extrabold tabular-nums tracking-[-0.03em] text-ink">{s.value}</div>
            </div>
          ))}
        </div>

        <ul className="divide-y-2 divide-ink overflow-hidden rounded-[8px] border-2 border-ink">
          {rows.map((a, i) => (
            <li key={a.name} className="flex items-center gap-3 bg-cream px-2.5 py-2">
              <Avatar
                tone={a.status === "Ready" ? "blue" : a.status === "Warming" ? "red" : "neutral"}
                label={a.name.slice(-2)}
              />
              <div className="w-[76px] shrink-0">
                <div className="text-[11.5px] font-bold text-ink">{a.name}</div>
                <div className="text-[10px] text-muted">{a.group}</div>
              </div>
              <Track className="flex-1">
                <m.div
                  className={cn(
                    "h-full border-r-[1.5px] border-ink",
                    a.status === "Ready" ? "bg-mint" : "bg-red",
                  )}
                  initial={{ width: 0 }}
                  animate={inView ? { width: `${a.progress}%` } : undefined}
                  transition={{ duration: 1, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                />
              </Track>
              <Chip tone={statusTone[a.status]} className="w-[66px] justify-center">
                {a.status}
              </Chip>
            </li>
          ))}
        </ul>
      </MockWindow>
    </div>
  );
}
