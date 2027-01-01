import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, Bot, Search, Send } from "lucide-react";
import { TS_NICHES, TS_SERVICES, TS_STATUSES } from "@/data/telegram-services";
import { CONTACT } from "@/lib/constants";
import { Container } from "@/components/ui/container";
import { OrderBuilder } from "@/components/telegram-services/order-builder";
import { TrackOrder } from "@/components/telegram-services/track-order";
import { GHOST_BUTTON, MONO, TG_BUTTON } from "@/components/telegram-services/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Telegram services",
  description:
    "Order a Telegram Ads approval bot or channel approval for casino, betting, poker, peptides, crypto, forex and other hard niches. Pick your niche, send your order, track its status.",
  alternates: { canonical: "/telegram-services" },
};

const SERVICE_CARD_ICONS = { "ads-approval-bot": Bot, "channel-approval": BadgeCheck } as const;

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className={cn(MONO, "text-[0.8rem] uppercase tracking-[0.08em] text-white/60")}>
      <span aria-hidden="true">✦ </span>
      {children}
      <span aria-hidden="true"> ✦</span>
    </p>
  );
}

export default function TelegramServicesPage() {
  const steps = TS_STATUSES.filter((s) => s.id !== "cancelled");

  return (
    <div className="relative isolate overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-[-12%] -z-10 size-[720px] rounded-full bg-[radial-gradient(circle,rgba(42,171,238,0.2),transparent_65%)]"
      />

      {/* Hero */}
      <section className="pb-20 pt-32 sm:pt-36 lg:pb-24 lg:pt-40">
        <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
            <Eyebrow>Telegram / Services</Eyebrow>
            <h1 className="mt-6 font-display text-[clamp(2.3rem,1.3rem+3.6vw,4.4rem)] uppercase leading-[0.95] tracking-[-0.035em]">
              Telegram services
              <span className="block text-[#6cc8f5]">for hard niches</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-white/75">
              Pick your niche, choose an ads approval bot or channel approval, and send your order. You get an order ID straight away,
              and our team messages you to confirm the details before anything is paid.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#order" className={TG_BUTTON}>
                <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Start your order
              </a>
              <a href="#track" className={GHOST_BUTTON}>
                <Search className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Track an order
              </a>
            </div>
          </div>

          {/* The two services, each a shortcut into the order form */}
          <ul className="mx-auto grid w-full max-w-[520px] gap-5 sm:grid-cols-2 lg:mx-0 lg:max-w-none lg:grid-cols-1 xl:grid-cols-2">
            {TS_SERVICES.map((s, i) => {
              const Icon = SERVICE_CARD_ICONS[s.id];
              const blue = i === 0;
              return (
                <li key={s.id} className={cn(blue ? "sm:-rotate-[2deg] xl:mt-10" : "sm:rotate-[2deg]")}>
                  <Link
                    href={`/telegram-services?service=${s.id}#order`}
                    className={cn(
                      "group flex h-full flex-col rounded-[20px] border-2 border-ink p-6 transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5",
                      blue
                        ? "bg-[#2AABEE] text-white shadow-[6px_6px_0_0_#000] hover:shadow-[8px_8px_0_0_#000]"
                        : "bg-cream text-ink shadow-[6px_6px_0_0_#2AABEE] hover:shadow-[8px_8px_0_0_#2AABEE]",
                    )}
                  >
                    <span className={cn("grid size-12 place-items-center rounded-[12px] border-2 border-ink", blue ? "bg-cream text-ink" : "bg-[#2AABEE] text-white")}>
                      <Icon className="size-6" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="mt-5 font-display text-[1.45rem] uppercase leading-[0.95] tracking-[-0.02em]">{s.name}</span>
                    <span className={cn("mt-2 text-[0.95rem] leading-relaxed", blue ? "text-white/90" : "text-muted")}>{s.short}</span>
                    <span className="mt-6 inline-flex items-center gap-1.5 font-extrabold underline decoration-2 underline-offset-[5px]">
                      Order this
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Tape: the niches */}
      <div aria-hidden="true" className="relative -mx-4 rotate-[1.2deg] border-y-2 border-ink bg-[#2AABEE] py-3 shadow-[0_6px_0_0_#000]">
        <p className={cn(MONO, "flex gap-6 overflow-hidden whitespace-nowrap text-[0.95rem] font-bold uppercase tracking-[0.1em] text-white")}>
          {[0, 1, 2].flatMap((n) =>
            TS_NICHES.filter((x) => x.id !== "other").map((x) => (
              <span key={`${n}-${x.id}`} className="inline-flex shrink-0 items-center gap-6">
                {x.label}
                <span className="text-ink">✦</span>
              </span>
            )),
          )}
        </p>
      </div>

      {/* Order */}
      <section id="order" className="scroll-mt-16 py-20 lg:py-24">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Place an order</Eyebrow>
              <h2 className="mt-3 font-display text-[clamp(2rem,1.4rem+2vw,3.2rem)] uppercase leading-none tracking-[-0.03em]">Build your order</h2>
            </div>
            <p className="max-w-sm text-[0.95rem] text-white/60">Three picks and one short form. Your ticket fills in as you go and gets its order ID when you send it.</p>
          </div>
          <Suspense fallback={<div className="h-[640px] rounded-[20px] border-2 border-white/12 bg-ink-2" />}>
            <OrderBuilder />
          </Suspense>
        </Container>
      </section>

      {/* What happens next: the statuses an order moves through */}
      <section id="next" className="border-t-2 border-white/10 py-20 lg:py-24">
        <Container>
          <Eyebrow>After you order</Eyebrow>
          <h2 className="mt-3 max-w-2xl font-display text-[clamp(2rem,1.4rem+2vw,3.2rem)] uppercase leading-none tracking-[-0.03em]">
            Follow your order <span className="text-[#6cc8f5]">stop by stop</span>
          </h2>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
            <span aria-hidden="true" className="absolute left-[22px] top-3 h-[calc(100%-1.5rem)] w-[3px] rounded-full bg-white/12 md:left-0 md:top-[22px] md:h-[3px] md:w-full" />
            {steps.map((s, i) => (
              <li key={s.id} className="relative flex gap-4 md:flex-col md:gap-5">
                <span
                  className={cn(
                    MONO,
                    "relative grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink text-[0.95rem] font-bold shadow-[3px_3px_0_0_#000]",
                    i === 0 ? "bg-yellow text-ink" : i === steps.length - 1 ? "bg-mint text-ink" : "bg-[#2AABEE] text-white",
                  )}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-[1.2rem] uppercase leading-none tracking-[-0.02em]">{s.label}</h3>
                  <p className="mt-2 max-w-xs text-[0.93rem] leading-relaxed text-white/65">{s.customer}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Track */}
      <section id="track" className="scroll-mt-16 pb-24 lg:pb-32">
        <Container>
          <div className="relative overflow-hidden rounded-[24px] border-2 border-ink bg-ink-2 p-7 shadow-[8px_8px_0_0_#2AABEE] sm:p-10 lg:p-12">
            <Search aria-hidden="true" className="pointer-events-none absolute -bottom-14 -right-8 size-64 -rotate-12 text-white/[0.04]" strokeWidth={1.25} />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <Eyebrow>Already ordered?</Eyebrow>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,1.4rem+1.6vw,3rem)] uppercase leading-[0.98] tracking-[-0.03em]">Track an order</h2>
                <p className="mt-4 max-w-md text-white/70">
                  Enter the order ID from your ticket to see where it is. Lost it? Message{" "}
                  <a href={`https://t.me/${CONTACT.telegram}`} target="_blank" rel="noopener noreferrer" className="font-bold text-white underline underline-offset-2 hover:text-[#6cc8f5]">
                    @{CONTACT.telegram}
                  </a>{" "}
                  on Telegram.
                </p>
              </div>
              <TrackOrder />
            </div>
          </div>
          <p className="mt-10 flex items-center justify-center gap-2 text-center text-[0.9rem] text-white/50">
            <ArrowDown className="size-4 rotate-180" strokeWidth={2.5} aria-hidden="true" />
            <a href="#order" className="font-bold text-white/70 underline-offset-4 hover:text-white hover:underline">
              Back to the order form
            </a>
          </p>
        </Container>
      </section>
    </div>
  );
}
