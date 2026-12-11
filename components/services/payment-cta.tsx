import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import {
  SERVICE_LINKS,
  isExternalUrl,
  isPaymentPlaceholder,
  type ServiceKey,
} from "@/lib/constants";
import { getService } from "@/data/services";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Resolves where a "Get started" button should go.
 * Real external checkout URL → external checkout.
 * Priced service → dedicated `/checkout/<slug>` page.
 * Custom-quote service → `/contact?service=<slug>`.
 */
export function resolvePaymentHref(key: ServiceKey): { href: string; placeholder: boolean } {
  const link = SERVICE_LINKS[key];
  if (isPaymentPlaceholder(link.payment)) {
    const slug = link.details.split("/").pop() ?? "";
    const service = getService(slug);
    if (service?.pricing && service.pricing.plans.length > 0) {
      return { href: `/checkout/${slug}`, placeholder: false };
    }
    return { href: `/contact?service=${slug}`, placeholder: false };
  }
  return { href: link.payment, placeholder: false };
}

/** A single "Get started" button bound to a service's payment link. */
export function PaymentButton({
  serviceKey,
  label = "Get started",
  variant = "primary",
  size = "md",
  className,
}: {
  serviceKey: ServiceKey;
  label?: string;
  variant?: "primary" | "secondary" | "dark" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { href, placeholder } = resolvePaymentHref(serviceKey);
  const classes = buttonClasses({ variant, size, className });
  const data = {
    "data-payment-link": SERVICE_LINKS[serviceKey].payment,
    "data-payment-placeholder": placeholder ? "true" : "false",
  };

  if (isExternalUrl(href)) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...data}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...data}>
      {label}
    </Link>
  );
}

/** Full "Get started" section used on every service and product page. */
export function PaymentCTA({
  serviceKey,
  hasPricing = false,
  className,
}: {
  serviceKey: ServiceKey;
  /** When the page lists plans, the main button jumps to them. */
  hasPricing?: boolean;
  className?: string;
}) {
  const link = SERVICE_LINKS[serviceKey];
  const slug = link.details.split("/").pop() ?? "";
  const service = getService(slug);
  const name = service?.name ?? "this service";
  const isProduct = service?.kind === "product";

  const nextSteps = isProduct
    ? [hasPricing ? "Choose a plan and make a payment" : "Complete checkout", "We confirm your setup and access", "Start using " + name]
    : [hasPricing ? "Choose a plan and make a payment" : "Complete checkout", "We confirm your goals and scope", "Work begins"];

  return (
    <div
      id="get-started"
      className={cn(
        "relative overflow-hidden rounded-[20px] border-2 border-ink bg-ink text-white shadow-[6px_6px_0_0_#D63D52]",
        className,
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-grid-light" />
      <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
        <div>
          <p className="text-eyebrow text-yellow">Get started</p>
          <h2 className="mt-4 text-h2 text-white">{name}</h2>
          <p className="mt-5 max-w-md text-lead text-white/80">
            {isProduct
              ? "Set up your access in a few steps. Questions first? Talk to us and we'll walk you through it."
              : "Start with a clear scope. Questions first? Talk to us and we'll help you choose the right setup."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {hasPricing ? (
              <a href="#pricing" className={buttonClasses({ variant: "primary", size: "lg", className: "shadow-[3px_3px_0_0_#FFFDF8] hover:shadow-[4px_4px_0_0_#FFFDF8]" })}>
                Choose a plan →
              </a>
            ) : (
              <PaymentButton serviceKey={serviceKey} size="lg" label="Get started →" className="shadow-[3px_3px_0_0_#FFFDF8] hover:shadow-[4px_4px_0_0_#FFFDF8]" />
            )}
            <Link href={`/contact?service=${slug}`} className={buttonClasses({ variant: "secondary", size: "lg", className: "shadow-none hover:shadow-[4px_4px_0_0_#D63D52]" })}>
              <MessageCircle className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Talk to us first
            </Link>
          </div>
        </div>

        <div className="rounded-[18px] border-2 border-ink bg-cream p-6 text-ink shadow-nb">
          <h3 className="text-xl tracking-[-0.03em] text-ink">What happens next</h3>
          <ol className="mt-5 space-y-4">
            {nextSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-yellow font-mono text-xs font-bold text-ink">
                  {i + 1}
                </span>
                <span className="pt-0.5 font-medium text-ink">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-center gap-2 border-t-2 border-ink pt-5 text-sm font-medium text-ink">
            <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-ink bg-mint">
              <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
            </span>
            You&rsquo;ll see the scope and price before you pay
          </div>
        </div>
      </div>
    </div>
  );
}
