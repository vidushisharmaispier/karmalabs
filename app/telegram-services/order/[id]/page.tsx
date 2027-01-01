import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, CircleX, Send } from "lucide-react";
import { TS_STATUSES, tsNicheLabel, tsService, tsStatus } from "@/data/telegram-services";
import { CONTACT } from "@/lib/constants";
import { normalizeOrderId, ORDER_ID_PATTERN } from "@/lib/telegram-orders";
import { isDatabaseConfigured } from "@/lib/server/db";
import { getOrder, toPublicOrder, type PublicOrder } from "@/lib/server/telegram-orders";
import { Container } from "@/components/ui/container";
import { TrackOrder } from "@/components/telegram-services/track-order";
import { MONO, TG_BUTTON } from "@/components/telegram-services/styles";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const fmt = (iso: string) => `${dateFmt.format(new Date(iso))} UTC`;

type Lookup = { kind: "found"; order: PublicOrder } | { kind: "not-found"; id: string } | { kind: "unavailable"; id: string };

async function lookup(rawId: string): Promise<Lookup> {
  const id = normalizeOrderId(decodeURIComponent(rawId));
  if (!ORDER_ID_PATTERN.test(id)) return { kind: "not-found", id: decodeURIComponent(rawId).slice(0, 40) };
  if (!isDatabaseConfigured()) return { kind: "unavailable", id };
  try {
    const order = await getOrder(id);
    return order ? { kind: "found", order: toPublicOrder(order) } : { kind: "not-found", id };
  } catch (err) {
    console.error("[telegram-services:status] lookup failed:", err instanceof Error ? err.message : err);
    return { kind: "unavailable", id };
  }
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-[80vh] overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] -z-10 size-[640px] rounded-full bg-[radial-gradient(circle,rgba(42,171,238,0.2),transparent_65%)]"
      />
      <Container className="max-w-[880px] pb-24 pt-32 sm:pt-36">
        <Link href="/telegram-services" className="inline-flex items-center gap-2 text-[0.9rem] font-bold text-white/70 hover:text-white">
          <ArrowLeft className="size-4" strokeWidth={2.75} aria-hidden="true" />
          Telegram services
        </Link>
        {children}
      </Container>
    </div>
  );
}

function Problem({ title, text, id }: { title: string; text: React.ReactNode; id: string }) {
  return (
    <Shell>
      <div className="mt-8 rounded-[20px] border-2 border-white/12 bg-ink-2 p-7 sm:p-10">
        <p className={cn(MONO, "text-[0.78rem] uppercase tracking-[0.1em] text-white/55")}>Order {id}</p>
        <h1 className="mt-3 font-display text-[clamp(1.9rem,1.4rem+1.6vw,2.8rem)] uppercase leading-[0.98] tracking-[-0.03em]">{title}</h1>
        <p className="mt-4 max-w-lg text-white/70">{text}</p>
        <div className="mt-8">
          <TrackOrder />
        </div>
      </div>
    </Shell>
  );
}

export default async function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await lookup(id);
  const telegram = (
    <a href={`https://t.me/${CONTACT.telegram}`} target="_blank" rel="noopener noreferrer" className="font-bold text-white underline underline-offset-2 hover:text-[#6cc8f5]">
      @{CONTACT.telegram}
    </a>
  );

  if (result.kind === "not-found") {
    return <Problem id={result.id} title="We couldn't find that order" text={<>Check the ID on your ticket and try again, or message {telegram} on Telegram.</>} />;
  }
  if (result.kind === "unavailable") {
    return <Problem id={result.id} title="Order status isn't available right now" text={<>Please try again in a few minutes, or message {telegram} on Telegram with your order ID.</>} />;
  }

  const { order } = result;
  const current = tsStatus(order.status);
  const cancelled = order.status === "cancelled";
  const flow = TS_STATUSES.filter((s) => s.id !== "cancelled");
  const reachedIndex = flow.findIndex((s) => s.id === order.status);
  const when = (status: string) => [...order.statusHistory].reverse().find((h) => h.status === status)?.at;

  return (
    <Shell>
      <div className="mt-8 rounded-[20px] border-2 border-ink bg-cream text-ink shadow-[8px_8px_0_0_#2AABEE]">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-t-[18px] bg-ink px-6 py-5 text-cream sm:px-8">
          <div>
            <p className={cn(MONO, "text-[0.68rem] uppercase tracking-[0.16em] text-cream/60")}>Order ticket · Telegram</p>
            <h1 className={cn(MONO, "mt-1.5 text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold leading-none tracking-[0.02em]")}>{order.id}</h1>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-1.5 text-[0.9rem] font-extrabold",
              cancelled ? "bg-coral text-ink" : order.status === "completed" ? "bg-mint text-ink" : order.status === "new" ? "bg-yellow text-ink" : "bg-[#2AABEE] text-white",
            )}
          >
            {current.label}
          </span>
        </div>

        <div className="grid gap-8 px-6 py-7 sm:px-8 md:grid-cols-[1fr_1.2fr]">
          <dl className="grid content-start gap-3">
            {[
              ["Service", tsService(order.service)?.name ?? order.service],
              ["Niche", tsNicheLabel(order.niche, order.nicheOther)],
              ["Placed", fmt(order.createdAt)],
              ["Updated", fmt(order.updatedAt)],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3">
                <dt className={cn(MONO, "text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>{k}</dt>
                <dd className="text-[0.95rem] font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="text-[1rem] leading-relaxed">{current.customer}</p>
            {cancelled ? (
              <p className="mt-5 inline-flex items-center gap-2 rounded-[10px] border-2 border-ink bg-coral/40 px-3 py-2 text-sm font-bold">
                <CircleX className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Cancelled {when("cancelled") ? fmt(when("cancelled")!) : ""}
              </p>
            ) : (
              <ol className="mt-6 space-y-0">
                {flow.map((s, i) => {
                  const done = i <= reachedIndex;
                  const at = when(s.id);
                  return (
                    <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
                      {i < flow.length - 1 && (
                        <span aria-hidden="true" className={cn("absolute left-[13px] top-7 h-[calc(100%-1.5rem)] w-[3px] rounded-full", i < reachedIndex ? "bg-[#1f7a4a]" : "bg-ink/12")} />
                      )}
                      <span
                        className={cn(
                          "relative grid size-7 shrink-0 place-items-center rounded-full border-2",
                          done ? "border-ink bg-mint" : "border-ink/25 bg-cream",
                          i === reachedIndex && "shadow-[2px_2px_0_0_#111315]",
                        )}
                      >
                        {done && <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />}
                      </span>
                      <div className="pt-0.5">
                        <p className={cn("font-extrabold", done ? "text-ink" : "text-subtle")}>
                          {s.label}
                          <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                        </p>
                        {done && at && <p className={cn(MONO, "mt-0.5 text-[0.75rem] text-muted")}>{fmt(at)}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-white/70">Questions about this order? Message {telegram} on Telegram with your order ID.</p>
        <a href={`https://t.me/${CONTACT.telegram}`} target="_blank" rel="noopener noreferrer" className={cn(TG_BUTTON, "h-12")}>
          <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
          Message us
        </a>
      </div>
    </Shell>
  );
}
