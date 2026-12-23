"use client";

import { useRef } from "react";
import { ArrowRight, ClipboardCheck, Mail, Send, X } from "lucide-react";
import { CONTACT } from "@/lib/constants";
import { gmailComposeUrl, mailtoUrl } from "@/lib/email-links";
import { CopyEmail } from "@/components/ui/copy-email";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getOrderStops, MONO, TELEGRAM_URL } from "./order-steps";

/**
 * "Book an order": opens an order ticket with the 4-stop route and buttons
 * to message us on Telegram or by email. Nothing is charged here; we send a
 * payment link once the order is confirmed.
 */
export function BookOrderButton({
  plan,
  commentPrice,
  postPrice,
  maxAge,
  label = "Book an order",
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  /** e.g. { name: "One comment", price: 29 }. Leave out for a general booking. */
  plan?: { name: string; price: number };
  commentPrice: number;
  postPrice: number;
  maxAge: number;
  label?: string;
  variant?: "primary" | "secondary" | "dark";
  size?: "md" | "lg";
  className?: string;
  /** Replaces the button's icon and label, e.g. for the sticky button. */
  children?: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stops = getOrderStops({ commentPrice, postPrice, maxAge });

  const subject = plan ? `Order: ${plan.name} ($${plan.price})` : "Reddit order";
  const body = [
    "Hi Karma Labs,",
    "",
    plan ? `I'd like to book: ${plan.name} ($${plan.price})` : "I'd like to book a Reddit comment or post.",
    "Target subreddit or thread: ",
    "Brand brief (brand, link, what to say): ",
    "",
    "Thanks",
  ].join("\n");
  // Gmail in a new tab works without a desktop email app; mailto: is the fallback.
  const gmail = gmailComposeUrl(CONTACT.email, subject, body);
  const mailto = mailtoUrl(CONTACT.email, subject, body);

  const fields: [string, React.ReactNode][] = [
    ["Item", plan ? plan.name : `Comment ($${commentPrice}) or post ($${postPrice})`],
    ["Placement", "The subreddit or thread you choose"],
    ["Account", `Aged niche account, up to ${maxAge} years`],
    [
      "Status",
      <span key="status" className="inline-flex items-center gap-2 text-[#1f7a4a]">
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-80 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-[#1f7a4a]" />
        </span>
        Waiting for your brief
      </span>,
    ],
  ];

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={buttonClasses({ variant, size, className })}>
        {children ?? (
          <>
            <ClipboardCheck className="size-4" strokeWidth={2.5} aria-hidden="true" />
            {label}
            <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
          </>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="order-ticket-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto max-h-[94vh] w-[min(94vw,620px)] overflow-y-auto overflow-x-hidden bg-transparent p-2 backdrop:bg-black/80 backdrop:backdrop-blur-[2px]"
      >
        {/* The ticket */}
        <div className="relative rounded-[20px] border-2 border-ink bg-cream text-ink shadow-[8px_8px_0_0_#7ED6A4]">
          {/* Header strip */}
          <div className="flex items-center justify-between gap-4 rounded-t-[18px] bg-ink px-5 py-4 text-cream sm:px-7">
            <div>
              <p className="font-display text-[1.05rem] uppercase leading-none tracking-[-0.01em]">Karma Labs</p>
              <p className={cn(MONO, "mt-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-cream/60")}>Order ticket · Reddit</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-cream/30 hover:border-cream hover:bg-white/10"
              aria-label="Close"
            >
              <X className="size-5" strokeWidth={2.75} aria-hidden="true" />
            </button>
          </div>

          {/* Order details */}
          <div className="grid gap-6 px-5 pb-6 pt-6 sm:grid-cols-[1fr_auto] sm:px-7">
            <div>
              <h2 id="order-ticket-title" className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2.1rem)] uppercase leading-[0.95] tracking-[-0.02em]">
                {plan ? <>Book {plan.name}</> : <>Book your Reddit order</>}
              </h2>
              <dl className="mt-5 grid gap-2.5">
                {fields.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3">
                    <dt className={cn(MONO, "text-[0.7rem] uppercase tracking-[0.14em] text-muted")}>{k}</dt>
                    <dd className="text-[0.95rem] font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-end sm:justify-start">
              <p className="text-right">
                <span className={cn(MONO, "block text-[0.7rem] uppercase tracking-[0.14em] text-muted")}>{plan ? "Price" : "From"}</span>
                <span className="font-display text-[3.2rem] leading-none tracking-[-0.03em] text-red">${plan ? plan.price : commentPrice}</span>
                <span className={cn(MONO, "block text-[0.7rem] uppercase tracking-[0.1em] text-muted")}>per mention</span>
              </p>
              <span
                aria-hidden="true"
                className={cn(
                  MONO,
                  "mt-2 -rotate-[10deg] rounded-[8px] border-[3px] border-double border-red px-3 py-1.5 text-center text-[0.72rem] font-bold uppercase leading-tight tracking-[0.12em] text-red opacity-85",
                )}
              >
                Pay after
                <br />
                we confirm
              </span>
            </div>
          </div>

          {/* Perforation */}
          <div aria-hidden="true" className="relative h-6">
            <span className="absolute -left-[13px] top-0 size-6 rounded-full border-2 border-ink bg-ink" />
            <span className="absolute -right-[13px] top-0 size-6 rounded-full border-2 border-ink bg-ink" />
            <span className="absolute inset-x-6 top-1/2 border-t-[3px] border-dashed border-ink/25" />
          </div>

          {/* Route */}
          <div className="px-5 pb-5 pt-4 sm:px-7">
            <p className={cn(MONO, "text-[0.7rem] font-bold uppercase tracking-[0.16em] text-muted")}>Your route</p>
            <ol className="relative mt-4">
              <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-[4px] rounded-full bg-[linear-gradient(180deg,var(--color-coral),var(--color-yellow),#8db8ff,var(--color-mint))]" />
              {stops.map((s, i) => (
                <li key={s.name} className="relative flex gap-4 pb-4 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="relative z-10 mt-0.5 size-[26px] shrink-0 rounded-full border-[3px] border-ink"
                    style={{ backgroundColor: s.color }}
                  />
                  <div>
                    <p className="text-[0.95rem] font-extrabold leading-tight">
                      <span className={cn(MONO, "mr-2 text-[0.75rem]")} style={{ color: s.ink }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[0.88rem] leading-snug text-muted">{s.short}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Actions + barcode, pinned so they're always one tap away */}
          <div className="sticky bottom-0 z-20 rounded-b-[18px] border-t-2 border-ink bg-cream px-5 pb-4 pt-4 sm:px-7">
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className={cn(buttonClasses({ size: "md" }), "sm:flex-1")}>
                <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Chat on Telegram
              </a>
              <a
                href={gmail}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonClasses({ variant: "dark", size: "md" }), "sm:flex-1")}
              >
                <Mail className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Email your brief
              </a>
            </div>
            <p className="mt-3 text-center text-[0.8rem] leading-relaxed text-muted">
              Opens Gmail. Use another email app?{" "}
              <a href={mailto} className="font-bold text-ink underline decoration-2 underline-offset-4">
                Open it
              </a>{" "}
              or <CopyEmail email={CONTACT.email} className="text-ink" /> ({CONTACT.email}).
            </p>
            <div aria-hidden="true" className="mt-4 hidden items-center gap-3 sm:flex">
              <span className="h-7 flex-1 bg-[repeating-linear-gradient(90deg,#111315_0_2px,transparent_2px_4px,#111315_4px_7px,transparent_7px_9px,#111315_9px_10px,transparent_10px_13px)] opacity-80" />
              <span className={cn(MONO, "text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted")}>
                KL-RDT-{plan ? plan.price : "00"}
              </span>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
