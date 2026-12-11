"use client";

import { useRef } from "react";
import { m, useInView } from "framer-motion";
import { Check } from "lucide-react";
import { TG_ADS_STEPS } from "@/components/mockups/tg-ads-visual";
import { useCycle } from "@/components/mockups/use-cycle";

const ease = [0.16, 1, 0.3, 1] as const;

/* Illustrative interface data: mentions per topic this week. */
const BARS = [
  { label: "Pricing", v: 34 },
  { label: "Switching", v: 48 },
  { label: "Integrations", v: 56 },
  { label: "Onboarding", v: 70 },
  { label: "Support", v: 82 },
  { label: "Roadmap", v: 96 },
];

const STATS = [
  { label: "Threads", value: "128" },
  { label: "Topics", value: "42" },
  { label: "Channels", value: "18" },
];

/**
 * The hero's one dominant element, in the original site's style:
 * a black "live" dashboard card, with two signal cards beneath it.
 */
export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, { margin: "0px 0px -10% 0px" });
  const step = useCycle(TG_ADS_STEPS.length, active, 1100, 2400);
  const done = step >= TG_ADS_STEPS.length;
  const current = TG_ADS_STEPS[Math.min(step, TG_ADS_STEPS.length - 1)];

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[540px]"
      role="img"
      aria-label="Illustration of the Karma Labs dashboard: community threads and topics on Reddit, a Telegram Ads top-up workflow and a contextual reply ready to post."
    >
      {/* Colour blobs, as on the original site */}
      <div
        aria-hidden="true"
        className="absolute -right-8 -top-14 size-40 rotate-[18deg] rounded-[45%_55%_35%_65%] border-2 border-ink bg-blue shadow-nb sm:-right-16 sm:size-48"
      />

      {/* Black dashboard card */}
      <m.div
        initial={{ opacity: 0, y: 24, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: 0.6 }}
        transition={{ duration: 0.8, delay: 0.15, ease }}
        className="relative rounded-[16px] border-2 border-ink bg-ink p-5 text-white shadow-[6px_6px_0_0_#111315] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-eyebrow text-white">Community intelligence</span>
          <span className="text-eyebrow rounded-full border-2 border-ink bg-yellow px-2.5 py-1 text-ink">Live</span>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3">
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className="text-xs font-medium text-white/70">{s.label}</dt>
              <dd className="mt-1 font-display text-3xl text-yellow">{s.value}</dd>
            </div>
          ))}
        </dl>

        {/* Topic chart */}
        <div className="mt-5 rounded-[14px] border border-white/15 bg-grid-light p-4">
          <div className="flex h-36 items-end gap-2.5 sm:h-40">
            {BARS.map((b, i) => (
              <m.div
                key={b.label}
                title={b.label}
                className={`flex-1 rounded-t-[6px] border-2 border-ink ${i % 2 === 0 ? "bg-[#E8677A]" : "bg-[#3E7BD0]"}`}
                initial={{ height: 0 }}
                animate={{ height: `${b.v}%` }}
                transition={{ duration: 0.9, delay: 0.45 + i * 0.08, ease }}
              />
            ))}
          </div>
        </div>

        {/* Highlighted thread */}
        <div className="mt-4 rounded-[14px] border-2 border-ink bg-cream p-4 text-ink">
          <p className="text-eyebrow text-blue">High-relevance thread</p>
          <p className="mt-2 text-[1.05rem] font-extrabold leading-snug tracking-[-0.02em]">
            &ldquo;How are you tracking feature requests once customers start piling up?&rdquo;
          </p>
          <p className="mt-2 text-xs text-muted">
            <span className="font-bold text-ink">r/SaaS</span> &nbsp;Intent: <span className="font-bold text-ink">High</span>
          </p>
        </div>
      </m.div>

      {/* Signal cards */}
      <div className="relative mt-5 grid grid-cols-2 gap-4 sm:-mx-4 sm:-mt-1">
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7, ease }}
          className="-rotate-2 rounded-[18px] border-2 border-ink bg-yellow p-4 text-ink shadow-nb"
        >
          <p className="text-eyebrow">TG-Ads workflow</p>
          <p className="mt-2 flex items-center gap-2 font-display text-lg leading-tight sm:text-xl">
            {done ? (
              <>
                <Check className="size-5 shrink-0" strokeWidth={4} aria-hidden="true" /> Balance updated
              </>
            ) : (
              current.label
            )}
          </p>
          <p className="mt-1 text-xs font-medium">{done ? "Campaign live" : current.detail}</p>
        </m.div>
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.85, ease }}
          className="rotate-2 rounded-[18px] border-2 border-ink bg-red p-4 text-white shadow-nb"
        >
          <p className="text-eyebrow">Contextual reply</p>
          <p className="mt-2 font-display text-lg leading-tight sm:text-xl">Ready to post</p>
          <p className="mt-1 text-xs font-medium text-white/90">Follows r/SaaS rules</p>
        </m.div>
      </div>
    </div>
  );
}
