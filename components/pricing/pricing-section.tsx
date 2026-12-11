"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Clock } from "lucide-react";
import type { Service } from "@/data/services";
import { getServiceTheme } from "@/data/categories";
import { formatPrice, paymentKey } from "@/lib/payments";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PayButton } from "./pay-button";

/**
 * Plans and prices for one service, each with a "Make a payment" button.
 * If the service has an add-on (e.g. keyword research), a switch above the
 * plans changes every price. Services without pricing get a quote card.
 */
export function PricingPlans({ service, className }: { service: Service; className?: string }) {
  const pricing = service.pricing;
  const theme = getServiceTheme(service.slug);
  const [addon, setAddon] = useState(false);

  if (!pricing) {
    return (
      <div className={cn("flex flex-col gap-6 rounded-[18px] border-2 border-ink bg-cream p-6 shadow-nb sm:flex-row sm:items-center sm:justify-between sm:p-8", className)}>
        <div>
          <p className={cn("text-eyebrow", theme.text)}>Custom quote</p>
          <p className="mt-2 font-display text-[1.5rem] leading-tight tracking-[-0.03em] text-ink">Priced on your scope.</p>
          <p className="mt-2 max-w-xl text-muted">Tell us what you need and we&rsquo;ll send you a quote for {service.name}.</p>
        </div>
        <Link href={`/contact?service=${service.slug}`} className={buttonClasses({ variant: "primary", size: "lg", className: "shrink-0" })}>
          Get a quote
          <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const totalCards = pricing.plans.length + (pricing.bulkOrder ? 1 : 0);
  const cols =
    totalCards >= 4
      ? "md:grid-cols-2 xl:grid-cols-4"
      : totalCards === 3
        ? "md:grid-cols-3"
        : "md:grid-cols-2";

  return (
    <div className={className}>
      {pricing.addon && (
        <div className="mb-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <div role="radiogroup" aria-label={pricing.addon.label} className="inline-flex rounded-[14px] border-2 border-ink bg-cream p-1 shadow-nb-sm">
            {[false, true].map((on) => (
              <button
                key={String(on)}
                type="button"
                role="radio"
                aria-checked={addon === on}
                onClick={() => setAddon(on)}
                className={cn(
                  "rounded-[10px] px-4 py-2 text-sm font-extrabold transition-colors",
                  addon === on ? "bg-ink text-white" : "text-ink hover:bg-paper",
                )}
              >
                {on ? pricing.addon!.on : pricing.addon!.off}
              </button>
            ))}
          </div>
        </div>
      )}

      <ul className={cn("grid gap-6", cols)}>
        {pricing.plans.map((plan) => {
          const withAddon = addon && plan.addonPrice !== undefined;
          const amount = withAddon ? plan.addonPrice! : plan.price;
          const key = paymentKey(service.slug, plan.id, withAddon);
          const label = [plan.name, plan.quantity, pricing.addon ? (withAddon ? pricing.addon.on : pricing.addon.off).toLowerCase() : null]
            .filter(Boolean)
            .join(", ");
          return (
            <li key={plan.id} className="flex flex-col overflow-hidden rounded-[18px] border-2 border-ink bg-cream shadow-nb">
              <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[1.3rem] leading-tight tracking-[-0.03em] text-ink">{plan.name}</h3>
                {plan.quantity && <p className={cn("mt-1 text-sm font-extrabold", theme.text)}>{plan.quantity}</p>}

                <p className="mt-5 flex items-baseline gap-2">
                  <span className="font-display text-[2.6rem] leading-none tracking-[-0.04em] text-ink">
                    {formatPrice(amount)}
                  </span>
                  <span className="text-sm font-semibold text-muted">USD</span>
                </p>
                {pricing.addon && (
                  <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                    {withAddon ? pricing.addon.on : pricing.addon.off}
                  </p>
                )}
                {plan.description && <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{plan.description}</p>}

                <ul className="mt-5 space-y-2 border-t-2 border-ink/10 pt-5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[0.9rem] font-semibold text-ink">
                      <span className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] border-ink", theme.fill)}>
                        <Check className="size-2.5" strokeWidth={4} aria-hidden="true" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-7">
                  <PayButton paymentKey={key} serviceSlug={service.slug} planLabel={`${service.name}: ${label}`} price={formatPrice(amount)} />
                </div>
              </div>
            </li>
          );
        })}
        {pricing.bulkOrder && (
          <li className="flex flex-col overflow-hidden rounded-[18px] border-2 border-ink bg-cream shadow-nb">
            <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[1.3rem] leading-tight tracking-[-0.03em] text-ink">
                  {pricing.bulkOrder.title}
                </h3>
                <span
                  className={cn(
                    "shrink-0 rounded-full border-[1.5px] border-ink px-2.5 py-0.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.06em]",
                    theme.fill,
                  )}
                >
                  {pricing.bulkOrder.discountPercent}% OFF
                </span>
              </div>

              <p className="mt-5 flex items-baseline gap-2">
                <span className={cn("font-display text-[2.2rem] leading-none tracking-[-0.04em]", theme.text)}>
                  {pricing.bulkOrder.badge}
                </span>
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                Min. {pricing.bulkOrder.minQuantity} total units
              </p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
                {pricing.bulkOrder.description}
              </p>

              <ul className="mt-5 space-y-2 border-t-2 border-ink/10 pt-5">
                {pricing.bulkOrder.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[0.9rem] font-semibold text-ink">
                    <span
                      className={cn(
                        "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] border-ink",
                        theme.fill,
                      )}
                    >
                      <Check className="size-2.5" strokeWidth={4} aria-hidden="true" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <Link
                  href={`/checkout/${encodeURIComponent(service.slug)}?mode=bulk`}
                  className={buttonClasses({ variant: "primary", size: "md", className: "w-full" })}
                >
                  Customize
                  <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </li>
        )}
      </ul>

      {pricing.perks && (
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {pricing.perks.map((p) => (
            <li key={p.title} className="rounded-[14px] border-2 border-ink bg-paper p-5">
              <p className="font-extrabold text-ink">{p.title}</p>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      )}

      {pricing.note && (
        <p className="mt-8 flex items-start gap-3 rounded-[14px] border-2 border-ink bg-yellow-soft px-5 py-4 text-[0.95rem] font-semibold text-ink">
          <Clock className="mt-0.5 size-[18px] shrink-0" strokeWidth={2.5} aria-hidden="true" />
          {pricing.note}
        </p>
      )}
    </div>
  );
}
