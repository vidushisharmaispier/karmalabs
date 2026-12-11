"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, CreditCard, X } from "lucide-react";
import { isExternalUrl, isPaymentPlaceholder } from "@/lib/constants";
import { PAYMENT_LINKS } from "@/lib/payments";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * "Make a payment" button for one plan. When the plan has a real payment
 * link in lib/payments.ts it goes straight there. Until then it opens a
 * short message explaining that online payment is coming soon, with a link
 * to the contact page that carries the chosen service and plan.
 */
export function PayButton({
  paymentKey,
  serviceSlug,
  planLabel,
  price,
  variant = "primary",
  className,
}: {
  paymentKey: string;
  serviceSlug: string;
  /** Shown in the message, e.g. "Starter, 1,000 installs, with keyword research". */
  planLabel: string;
  /** Formatted price, e.g. "$299". */
  price: string;
  variant?: "primary" | "secondary" | "dark";
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const href = PAYMENT_LINKS[paymentKey] ?? "";
  const ready = !isPaymentPlaceholder(href);
  const classes = buttonClasses({ variant, size: "md", className: cn("w-full", className) });
  const label = (
    <>
      <CreditCard className="size-[18px]" strokeWidth={2.25} aria-hidden="true" />
      Make a payment
    </>
  );

  if (ready) {
    const external = isExternalUrl(href);
    return (
      <a
        href={href}
        className={classes}
        data-payment-key={paymentKey}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {label}
      </a>
    );
  }

  const contactHref = `/contact?service=${serviceSlug}&plan=${encodeURIComponent(paymentKey)}&intent=get-started`;

  return (
    <>
      <button
        type="button"
        className={classes}
        data-payment-key={paymentKey}
        data-payment-placeholder="true"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        {label}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`pay-title-${paymentKey}`}
        onClick={(e) => {
          // Close when the backdrop is clicked
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto w-[min(92vw,460px)] rounded-[20px] border-2 border-ink bg-cream p-0 text-ink shadow-[6px_6px_0_0_#111315] backdrop:bg-ink/50"
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border-2 border-ink bg-cream hover:bg-white"
            aria-label="Close"
          >
            <X className="size-4" strokeWidth={2.75} aria-hidden="true" />
          </button>
          <p className="text-eyebrow text-red">Make a payment</p>
          <h2 id={`pay-title-${paymentKey}`} className="mt-3 pr-10 text-[1.6rem] leading-[1.1] tracking-[-0.03em]">
            Online payment is coming soon.
          </h2>
          <div className="mt-5 rounded-[14px] border-2 border-ink bg-paper p-4">
            <p className="text-sm text-muted">You chose</p>
            <p className="mt-1 font-extrabold leading-snug">{planLabel}</p>
            <p className="mt-2 font-display text-2xl">{price}</p>
          </div>
          <p className="mt-5 leading-relaxed text-muted">
            We&rsquo;re setting up payments on the website. Send us your order and we&rsquo;ll help you complete it.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={contactHref} className={buttonClasses({ variant: "primary", size: "md" })}>
              Contact us about this plan
              <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
            </Link>
            <button type="button" onClick={() => dialogRef.current?.close()} className={buttonClasses({ variant: "secondary", size: "md" })}>
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
