"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { ArrowBigUp, Check, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, Chip, Line, MockWindow } from "./primitives";
import { useTypewriter } from "./use-typewriter";

const REPLY =
  "Depends on volume. Under ~50 customers a shared board is fine. Past that, tag each request by account so you can weigh it against revenue before it hits the roadmap.";

const CHECKS = ["Answers the question", "Matches the thread’s tone", "Follows r/SaaS rules"];

export function ThreadVisual({ variant = "card" }: { variant?: "card" | "full" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const { shown, done } = useTypewriter(REPLY, inView);
  const full = variant === "full";

  return (
    <div ref={ref} aria-hidden="true" className="relative select-none">
      <MockWindow
        title="Thread workspace"
        tone="red"
        status={<Chip>Relevant thread</Chip>}
        bodyClassName={cn("space-y-3", full && "p-5")}
      >
        {/* Original post */}
        <div className="flex gap-3">
          <div className="flex w-6 flex-col items-center gap-0.5 pt-0.5 text-ink">
            <ArrowBigUp className="size-4" strokeWidth={2} />
            <span className="font-mono text-[10px] font-medium tabular-nums">214</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <span className="font-bold text-ink">r/SaaS</span>
              <span>4h ago</span>
            </div>
            <p className="mt-1 text-[13px] font-bold leading-snug tracking-[-0.01em] text-ink">
              How are you tracking feature requests once customers start piling up?
            </p>
            <div className="mt-2 space-y-1.5">
              <Line className="w-[92%]" />
              <Line className="w-[70%]" />
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-[11px] font-medium text-muted">
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="size-3" strokeWidth={2} /> 38 comments
              </span>
            </div>
          </div>
        </div>

        {/* Draft reply */}
        <div className="relative ml-3 border-l-2 border-dashed border-ink pl-5">
          <div className="rounded-[10px] border-2 border-ink bg-red-soft p-3 shadow-nb-sm">
            <div className="flex items-center gap-2">
              <Avatar tone="brand" />
              <span className="text-[11.5px] font-bold text-ink">Contextual reply</span>
              <span className="ml-auto">
                <Chip tone={done ? "ready" : "neutral"}>{done ? "Ready" : "Drafting"}</Chip>
              </span>
            </div>
            <p className="mt-2 min-h-[4.2em] text-[12px] leading-relaxed text-ink">
              {shown}
              {!done && <span className="ml-px inline-block h-3 w-[2px] translate-y-0.5 animate-blink bg-ink" />}
            </p>
          </div>
        </div>

        {full && (
          <div className="flex flex-wrap gap-1.5 pl-8 pt-1">
            {CHECKS.map((label, i) => (
              <m.span
                key={label}
                initial={{ opacity: 0, y: 4 }}
                animate={done ? { opacity: 1, y: 0 } : undefined}
                transition={{ delay: 0.15 * i, duration: 0.35 }}
              >
                <Chip tone="ready">
                  <Check className="size-3" strokeWidth={3} />
                  {label}
                </Chip>
              </m.span>
            ))}
          </div>
        )}
      </MockWindow>
    </div>
  );
}
