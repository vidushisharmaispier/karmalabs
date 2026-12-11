import Link from "next/link";
import { ArrowRight, CreditCard } from "lucide-react";
import { isExternalUrl, isPaymentPlaceholder } from "@/lib/constants";
import { PAYMENT_LINKS } from "@/lib/payments";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * "Make a payment" button for one plan.
 * Routes to `/checkout?service=...&plan=...` (or to an external override URL
 * if a direct URL is configured in `lib/payments.ts`).
 */
export function PayButton({
  paymentKey,
  serviceSlug,
  variant = "primary",
  className,
}: {
  paymentKey: string;
  serviceSlug: string;
  planLabel?: string;
  price?: string;
  variant?: "primary" | "secondary" | "dark";
  className?: string;
}) {
  const overrideHref = PAYMENT_LINKS[paymentKey] ?? "";
  const useInternalCheckout = isPaymentPlaceholder(overrideHref);
  const classes = buttonClasses({ variant, size: "md", className: cn("w-full", className) });

  const label = (
    <>
      <CreditCard className="size-[18px]" strokeWidth={2.25} aria-hidden="true" />
      Make a payment
      <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
    </>
  );

  if (!useInternalCheckout && isExternalUrl(overrideHref)) {
    return (
      <a
        href={overrideHref}
        className={classes}
        data-payment-key={paymentKey}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    );
  }

  const checkoutHref = useInternalCheckout
    ? `/checkout/${encodeURIComponent(serviceSlug)}?plan=${encodeURIComponent(paymentKey)}`
    : overrideHref;

  return (
    <Link href={checkoutHref} className={classes} data-payment-key={paymentKey}>
      {label}
    </Link>
  );
}
