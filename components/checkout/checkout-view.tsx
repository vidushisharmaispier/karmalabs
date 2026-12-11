"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  Coins,
  CreditCard,
  ExternalLink,
  LoaderCircle,
  Mail,
  Minus,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { Service } from "@/data/services";
import { CONTACT } from "@/lib/constants";
import { formatPrice, paymentKey } from "@/lib/payments";
import {
  CHECKOUT_PAYMENT_METHODS,
  InvoiceStatus,
  PaymentCurrency,
  PaymentMethod,
} from "@/lib/payments/enums";
import { ContactForm } from "@/components/contact/contact-form";
import { Button, buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icon";
import { Sticker } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

interface CheckoutTheme {
  fill: string;
  soft: string;
  dot: string;
  text: string;
  stickerTone: "red" | "blue" | "yellow";
  accentShadow: string;
  inputFocus: string;
  ctaButton: string;
}

/**
 * Isolated per-service checkout palette:
 * - Reddit services -> Red
 * - Telegram (TG) services/products -> Blue
 * - All other services (e.g. Chrome Extension Installs) -> Yellow
 */
function getCheckoutTheme(slug: string): CheckoutTheme {
  const s = slug.toLowerCase();
  if (s.includes("reddit")) {
    return {
      fill: "bg-red text-white",
      soft: "bg-red-soft text-ink",
      dot: "bg-red",
      text: "text-red",
      stickerTone: "red",
      accentShadow: "shadow-[6px_6px_0_0_#D63D52]",
      inputFocus: "focus:shadow-[3px_3px_0_0_#D63D52]",
      ctaButton: "bg-red text-white hover:bg-red-deep",
    };
  }
  if (s.includes("tg")) {
    return {
      fill: "bg-blue text-white",
      soft: "bg-blue-soft text-ink",
      dot: "bg-blue",
      text: "text-blue",
      stickerTone: "blue",
      accentShadow: "shadow-[6px_6px_0_0_#245CA7]",
      inputFocus: "focus:shadow-[3px_3px_0_0_#245CA7]",
      ctaButton: "bg-blue text-white hover:bg-blue-deep",
    };
  }
  return {
    fill: "bg-yellow text-ink",
    soft: "bg-yellow-soft text-ink",
    dot: "bg-yellow",
    text: "text-yellow-deep",
    stickerTone: "yellow",
    accentShadow: "shadow-[6px_6px_0_0_#FFD454]",
    inputFocus: "focus:shadow-[3px_3px_0_0_#FFD454]",
    ctaButton: "bg-yellow text-ink hover:bg-[#f5c638]",
  };
}

const METHOD_META: Record<
  (typeof CHECKOUT_PAYMENT_METHODS)[number],
  { label: string; subtitle: string; icon: typeof CreditCard; badge: string }
> = {
  [PaymentMethod.STRIPE]: {
    label: "Stripe",
    subtitle: "Credit / debit cards & Apple Pay",
    icon: CreditCard,
    badge: "Cards",
  },
  [PaymentMethod.CRYPTOMUS]: {
    label: "Cryptomus",
    subtitle: "USDT, BTC, ETH, SOL & more",
    icon: Coins,
    badge: "Crypto",
  },
};

interface ActiveInvoice {
  id: string;
  paymentUrl?: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  expiresAt?: string;
}

interface CartEntry {
  paymentKey: string;
  planName: string;
  addonLabel?: string;
  unitPrice: number;
  quantity: number;
}

function parseInitialPlan(service: Service, initialPlanKey?: string) {
  const plans = service.pricing?.plans ?? [];
  let selectedPlanId = plans[0]?.id ?? "";
  let withAddon = false;

  if (initialPlanKey && initialPlanKey.startsWith(`${service.slug}/`)) {
    const rest = initialPlanKey.slice(service.slug.length + 1);
    withAddon = rest.endsWith("+addon");
    const rawPlanId = rest.replace("+addon", "");
    if (plans.some((p) => p.id === rawPlanId)) {
      selectedPlanId = rawPlanId;
    }
  }

  return { selectedPlanId, withAddon };
}

export function CheckoutView({
  service,
  initialPlanKey,
  initialInvoiceId,
  initialMode,
}: {
  service: Service;
  initialPlanKey?: string;
  initialInvoiceId?: string;
  initialMode?: "bulk";
}) {
  const theme = useMemo(() => getCheckoutTheme(service.slug), [service.slug]);
  const initial = useMemo(
    () => parseInitialPlan(service, initialPlanKey),
    [service, initialPlanKey],
  );
  const bulkConfig = service.pricing?.bulkOrder;
  const isBulkMode = initialMode === "bulk" && Boolean(bulkConfig);

  const [planId, setPlanId] = useState(initial.selectedPlanId);
  const [withAddon, setWithAddon] = useState(initial.withAddon);
  const [postsQty, setPostsQty] = useState(10);
  const [commentsQty, setCommentsQty] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<(typeof CHECKOUT_PAYMENT_METHODS)[number]>(
    PaymentMethod.STRIPE,
  );

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<ActiveInvoice | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const successDialogRef = useRef<HTMLDialogElement>(null);
  const shownPopupForInvoice = useRef<string | null>(null);

  const plans = service.pricing?.plans ?? [];
  const selectedPlan = plans.find((p) => p.id === planId) ?? plans[0];
  const hasAddonOption = Boolean(service.pricing?.addon && selectedPlan?.addonPrice !== undefined);
  const effectiveAddon = hasAddonOption && withAddon;

  const [cart, setCart] = useState<CartEntry[]>(() => {
    const startPlan = plans.find((p) => p.id === initial.selectedPlanId) ?? plans[0];
    if (!startPlan) return [];
    const startAddon = Boolean(service.pricing?.addon && startPlan.addonPrice !== undefined && initial.withAddon);
    return [
      {
        paymentKey: paymentKey(service.slug, startPlan.id, startAddon),
        planName: startPlan.name,
        addonLabel: startAddon ? service.pricing?.addon?.on : undefined,
        unitPrice: startAddon ? startPlan.addonPrice! : startPlan.price,
        quantity: 1,
      },
    ];
  });

  const addToCart = (plan: (typeof plans)[number], useAddon: boolean) => {
    const key = paymentKey(service.slug, plan.id, useAddon);
    const unitPrice = useAddon && plan.addonPrice !== undefined ? plan.addonPrice : plan.price;
    const addonLabel = useAddon ? service.pricing?.addon?.on : undefined;
    setPlanId(plan.id);
    setCart((prev) => {
      const existing = prev.find((item) => item.paymentKey === key);
      if (existing) {
        return prev.map((item) =>
          item.paymentKey === key ? { ...item, quantity: Math.min(100, item.quantity + 1) } : item,
        );
      }
      return [...prev, { paymentKey: key, planName: plan.name, addonLabel, unitPrice, quantity: 1 }];
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.paymentKey === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.paymentKey !== key));
  };

  const postsUnitPrice = plans.find((p) => p.id === "posts")?.price ?? 39;
  const commentsUnitPrice = plans.find((p) => p.id === "comments")?.price ?? 49;
  const totalBulkUnits = postsQty + commentsQty;
  const bulkMin = bulkConfig?.minQuantity ?? 10;
  const bulkDiscountPct = bulkConfig?.discountPercent ?? 10;
  const bulkSubtotal = postsQty * postsUnitPrice + commentsQty * commentsUnitPrice;
  const bulkDiscountAmount = Math.round(bulkSubtotal * (bulkDiscountPct / 100) * 100) / 100;
  const bulkTotalUsd = Math.round((bulkSubtotal - bulkDiscountAmount) * 100) / 100;
  const bulkValid = !isBulkMode || totalBulkUnits >= bulkMin;

  const cartTotalUsd = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalUsd = isBulkMode ? bulkTotalUsd : cartTotalUsd;
  const currentPaymentKey = isBulkMode
    ? `${service.slug}/bulk`
    : cart[0]?.paymentKey ?? paymentKey(service.slug, selectedPlan.id, effectiveAddon);
  const orderValid = isBulkMode ? bulkValid : cart.length > 0;

  const bulkSummaryLabel = [
    postsQty > 0 ? `${postsQty}× Reddit posts` : null,
    commentsQty > 0 ? `${commentsQty}× Comments & replies` : null,
  ]
    .filter(Boolean)
    .join(" + ");

  const inputClass = cn(
    "h-12 w-full rounded-[10px] border-2 border-ink bg-cream px-4 text-[0.9375rem] font-medium text-ink placeholder:font-normal placeholder:text-subtle transition-[box-shadow,border-color] duration-150 focus:outline-none",
    theme.inputFocus,
  );

  const fetchInvoiceStatus = useCallback(async (invoiceId: string) => {
    setCheckingStatus(true);
    try {
      const res = await fetch(`/api/payments/invoice/${encodeURIComponent(invoiceId)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        invoice?: ActiveInvoice;
        emailSent?: boolean;
      };
      if (res.ok && data.ok && data.invoice) {
        setInvoice((prev) => ({
          ...data.invoice!,
          paymentUrl: data.invoice!.paymentUrl || prev?.paymentUrl,
        }));
        if (data.emailSent) setEmailSent(true);
      }
    } catch {
      // Ignore transient polling errors
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    if (initialInvoiceId) {
      void fetchInvoiceStatus(initialInvoiceId);
    }
  }, [initialInvoiceId, fetchInvoiceStatus]);

  useEffect(() => {
    if (!invoice) return;
    const status = invoice.status.toLowerCase();
    if (
      status === InvoiceStatus.PAID ||
      status === InvoiceStatus.CANCELLED ||
      status === InvoiceStatus.EXPIRED
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      void fetchInvoiceStatus(invoice.id);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [invoice, fetchInvoiceStatus]);

  useEffect(() => {
    if (!invoice) return;
    if (
      invoice.status.toLowerCase() === InvoiceStatus.PAID &&
      shownPopupForInvoice.current !== invoice.id
    ) {
      shownPopupForInvoice.current = invoice.id;
      successDialogRef.current?.showModal();
    }
  }, [invoice]);

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBulkMode && totalBulkUnits < bulkMin) {
      setErrorMessage(`Minimum bulk order is ${bulkMin} total units.`);
      return;
    }
    if (!isBulkMode && cart.length === 0) {
      setErrorMessage("Add at least one plan to your order.");
      return;
    }
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentKey: currentPaymentKey,
          serviceSlug: service.slug,
          customerName,
          customerEmail,
          customerPhone: customerPhone || undefined,
          paymentMethod,
          currency: PaymentCurrency.USD,
          ...(isBulkMode
            ? { bulkOrder: { postsQty, commentsQty } }
            : { items: cart.map((c) => ({ paymentKey: c.paymentKey, quantity: c.quantity })) }),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        invoice?: ActiveInvoice;
        error?: { message?: string };
      };

      if (!res.ok || !data.ok || !data.invoice) {
        setErrorMessage(
          data.error?.message || "Unable to generate payment link. Please try again.",
        );
        return;
      }

      setInvoice(data.invoice);
      setEmailSent(false);

      if (data.invoice.paymentUrl) {
        window.open(data.invoice.paymentUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setErrorMessage("Network error while creating payment link. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const isPaid = invoice?.status.toLowerCase() === InvoiceStatus.PAID;

  return (
    <section className="relative isolate overflow-x-clip pb-24 pt-32 sm:pt-36 lg:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />

      <Container>
        {/* Back link + Service-specific Header */}
        <Link
          href={`/services/${service.slug}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-ink underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" strokeWidth={2.5} aria-hidden="true" />
          Back to {service.name}
        </Link>

        <div className="mt-6 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <Sticker tone={theme.stickerTone}>Checkout</Sticker>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em]",
                theme.fill,
              )}
            >
              <Icon name={service.icon} className="size-3.5" strokeWidth={2.5} />
              {service.name}
            </span>
          </div>
          <h1 className="mt-5 text-display text-ink">
            Order <em className={theme.text}>{service.name}.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-lead text-muted">{service.summary}</p>
        </div>

        {/* Paid Banner */}
        {isPaid && invoice && (
          <div
            className={cn(
              "mt-10 rounded-[20px] border-2 border-ink bg-cream p-6 sm:p-8",
              theme.accentShadow,
            )}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint shadow-nb-sm">
                  <CheckCircle2 className="size-6 text-ink" strokeWidth={2.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-eyebrow text-ink">Payment successful</p>
                  <h2 className="mt-1 text-h3 text-ink">
                    Thank you! Your {service.name} order is confirmed.
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    Invoice <span className="font-mono font-bold text-ink">{invoice.id}</span> &bull;{" "}
                    <span className="font-bold text-ink">
                      {formatPrice(invoice.amount)} {invoice.currency}
                    </span>
                    {emailSent ? " • Invoice sent to your email." : ""}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                className={theme.ctaButton}
                onClick={() => successDialogRef.current?.showModal()}
              >
                View receipt popup
              </Button>
            </div>
          </div>
        )}

        {/* SECTION 1 & SECTION 2 */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* SECTION 1: Isolated Order Details & Plan Selection */}
          <div className="space-y-6 lg:col-span-5">
            <div
              className={cn(
                "overflow-hidden rounded-[20px] border-2 border-ink bg-cream",
                theme.accentShadow,
              )}
            >
              <div aria-hidden="true" className={cn("h-3 border-b-2 border-ink", theme.dot)} />
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-eyebrow text-muted">Section 01</span>
                  <span
                    className={cn(
                      "rounded-full border-2 border-ink px-2.5 py-0.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.06em]",
                      theme.soft,
                    )}
                  >
                    {service.kind === "product" ? "Product" : "Service"}
                  </span>
                </div>
                <h2 className="mt-2 text-h3 text-ink">
                  {isBulkMode ? "Bulk order customizer" : "Order details"}
                </h2>

                {isBulkMode && bulkConfig ? (
                  <>
                    <div className="mt-5 space-y-3">
                      {[
                        {
                          label: "Reddit posts",
                          unitPrice: postsUnitPrice,
                          qty: postsQty,
                          setQty: setPostsQty,
                        },
                        {
                          label: "Comments and replies",
                          unitPrice: commentsUnitPrice,
                          qty: commentsQty,
                          setQty: setCommentsQty,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border-2 border-ink bg-paper p-3.5"
                        >
                          <div>
                            <div className="font-extrabold text-ink">{item.label}</div>
                            <div className="text-xs font-semibold text-muted">
                              {formatPrice(item.unitPrice)} each
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.label}`}
                              onClick={() => item.setQty((q) => Math.max(0, q - 1))}
                              className="grid size-8 place-items-center rounded-[8px] border-2 border-ink bg-cream text-ink hover:bg-white"
                            >
                              <Minus className="size-3.5" strokeWidth={2.75} />
                            </button>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              aria-label={`${item.label} quantity`}
                              value={item.qty}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, "");
                                const v = Math.max(0, Math.min(1000, Number(digits || "0")));
                                item.setQty(v);
                              }}
                              className="h-8 w-12 rounded-[8px] border-2 border-ink bg-cream text-center font-mono text-sm font-bold text-ink focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label={`Add 1 ${item.label}`}
                              onClick={() => item.setQty((q) => Math.min(1000, q + 1))}
                              className="h-8 rounded-[8px] border-2 border-ink bg-cream px-2 font-mono text-xs font-extrabold text-ink hover:bg-white"
                            >
                              +1
                            </button>
                            <button
                              type="button"
                              aria-label={`Add 5 ${item.label}`}
                              onClick={() => item.setQty((q) => Math.min(1000, q + 5))}
                              className="h-8 rounded-[8px] border-2 border-ink bg-cream px-2 font-mono text-xs font-extrabold text-ink hover:bg-white"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 rounded-[14px] border-2 border-ink bg-paper p-4 text-sm">
                      <div className="flex justify-between">
                        <span className="font-semibold text-muted">Total units</span>
                        <span className={cn("font-extrabold", totalBulkUnits < bulkMin ? "text-[#C2262E]" : "text-ink")}>
                          {totalBulkUnits} (min. {bulkMin})
                        </span>
                      </div>
                      <div className="mt-2 flex justify-between">
                        <span className="font-semibold text-muted">Subtotal</span>
                        <span className="font-bold text-ink">${bulkSubtotal.toLocaleString("en-US")}</span>
                      </div>
                      <div className="mt-1.5 flex justify-between">
                        <span className="font-semibold text-muted">
                          Bulk discount ({bulkDiscountPct}% off)
                        </span>
                        <span className={cn("font-extrabold", theme.text)}>
                          -${bulkDiscountAmount.toLocaleString("en-US")}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink/15 pt-3">
                        <span className="font-bold text-ink">Total due</span>
                        <span className="font-display text-3xl tracking-[-0.03em] text-ink">
                          ${totalUsd.toLocaleString("en-US")}{" "}
                          <span className="font-sans text-sm font-bold text-muted">USD</span>
                        </span>
                      </div>
                    </div>

                    {!bulkValid && (
                      <p role="alert" className="mt-3 text-xs font-bold text-[#C2262E]">
                        Add at least {bulkMin - totalBulkUnits} more unit{bulkMin - totalBulkUnits === 1 ? "" : "s"} to unlock the {bulkDiscountPct}% bulk discount.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                {/* Add-on toggle if applicable */}
                {service.pricing?.addon && (
                  <div className="mt-6">
                    <label className="block text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
                      {service.pricing.addon.label}
                    </label>
                    <div
                      role="radiogroup"
                      className="mt-2 inline-flex w-full rounded-[12px] border-2 border-ink bg-paper p-1"
                    >
                      {[false, true].map((on) => (
                        <button
                          key={String(on)}
                          type="button"
                          role="radio"
                          aria-checked={withAddon === on}
                          onClick={() => setWithAddon(on)}
                          className={cn(
                            "flex-1 rounded-[8px] px-3 py-2 text-xs font-extrabold transition-colors sm:text-sm",
                            withAddon === on ? "bg-ink text-white" : "text-ink hover:bg-cream",
                          )}
                        >
                          {on ? service.pricing!.addon!.on : service.pricing!.addon!.off}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Plan selector for this service only (with + Add to cart) */}
                <div className="mt-6">
                  <label className="block text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
                    Select &amp; add {service.name} plans
                  </label>
                  <div className="mt-2.5 space-y-2.5">
                    {plans.map((p) => {
                      const active = p.id === selectedPlan.id;
                      const useAddon = Boolean(service.pricing?.addon && p.addonPrice !== undefined && withAddon);
                      const price = useAddon ? p.addonPrice! : p.price;
                      const key = paymentKey(service.slug, p.id, useAddon);
                      const inCartQty = cart.find((c) => c.paymentKey === key)?.quantity ?? 0;

                      return (
                        <div
                          key={p.id}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-[12px] border-2 border-ink px-4 py-3 transition-all",
                            active
                              ? cn(theme.fill, "shadow-nb-sm")
                              : "bg-paper text-ink hover:bg-white",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => setPlanId(p.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="font-extrabold">{p.name}</div>
                            {p.quantity && (
                              <div className="text-xs font-semibold opacity-85">{p.quantity}</div>
                            )}
                          </button>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="font-display text-lg">{formatPrice(price)}</span>
                            <m.button
                              type="button"
                              whileTap={{ scale: 0.92 }}
                              whileHover={{ y: -1 }}
                              onClick={() => addToCart(p, useAddon)}
                              className="inline-flex h-8 items-center gap-1 rounded-[8px] border-2 border-ink bg-cream px-2.5 text-xs font-extrabold text-ink shadow-nb-sm transition-colors hover:bg-white"
                            >
                              <Plus className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                              {inCartQty > 0 ? `Add (${inCartQty})` : "Add"}
                            </m.button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Per-Service Cart */}
                <div className="mt-6 rounded-[14px] border-2 border-ink bg-paper p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                      <ShoppingBag className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      Your {service.name} cart
                    </span>
                    <span className={cn("inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-ink px-2.5 py-0.5 text-[11px] font-extrabold", theme.soft)}>
                      {cartTotalCount} {cartTotalCount === 1 ? "item" : "items"}
                    </span>
                  </div>

                  {cart.length === 0 ? (
                    <p className="mt-3 text-xs font-semibold text-muted">
                      Your cart is empty. Click <strong>+ Add</strong> on any plan above.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      <AnimatePresence initial={false}>
                        {cart.map((item) => (
                          <m.li
                            key={item.paymentKey}
                            layout
                            initial={{ opacity: 0, y: -8, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 16, scale: 0.95 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="flex items-center justify-between gap-2 rounded-[10px] border-2 border-ink bg-cream px-3 py-2 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-extrabold text-ink">{item.planName}</div>
                              {item.addonLabel && (
                                <div className="truncate text-[11px] font-semibold text-muted">
                                  {item.addonLabel}
                                </div>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.planName}`}
                                onClick={() => updateCartQty(item.paymentKey, -1)}
                                className="grid size-6 place-items-center rounded-[6px] border border-ink bg-paper text-ink hover:bg-white"
                              >
                                <Minus className="size-3" strokeWidth={2.75} />
                              </button>
                              <span className="w-5 text-center font-mono font-bold text-ink">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.planName}`}
                                onClick={() => updateCartQty(item.paymentKey, 1)}
                                className="grid size-6 place-items-center rounded-[6px] border border-ink bg-paper text-ink hover:bg-white"
                              >
                                <Plus className="size-3" strokeWidth={2.75} />
                              </button>
                              <span className="ml-1 font-display text-sm text-ink">
                                {formatPrice(item.unitPrice * item.quantity)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Remove ${item.planName}`}
                                onClick={() => removeFromCart(item.paymentKey)}
                                className="ml-0.5 grid size-6 place-items-center rounded-[6px] text-muted hover:text-[#C2262E]"
                              >
                                <Trash2 className="size-3.5" strokeWidth={2.25} />
                              </button>
                            </div>
                          </m.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}

                  <div className="mt-4 flex items-baseline justify-between gap-4 border-t-2 border-ink/15 pt-3">
                    <span className="text-sm font-bold text-muted">Total due</span>
                    <span className="font-display text-3xl tracking-[-0.03em] text-ink">
                      {formatPrice(totalUsd)}{" "}
                      <span className="font-sans text-sm font-bold text-muted">USD</span>
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2 border-t-2 border-ink/15 pt-4">
                    {selectedPlan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm font-semibold text-ink">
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
                </div>
                  </>
                )}

                {service.pricing?.note && (
                  <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted">
                    <Clock className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    {service.pricing.note}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: Payment Method & Checkout */}
          <div className="lg:col-span-7">
            <div
              className={cn(
                "overflow-hidden rounded-[20px] border-2 border-ink bg-cream",
                theme.accentShadow,
              )}
            >
              <div aria-hidden="true" className={cn("h-3 border-b-2 border-ink", theme.dot)} />
              <div className="p-6 sm:p-9">
                <span className="text-eyebrow text-muted">Section 02</span>
                <h2 className="mt-2 text-h3 text-ink">Payment method &amp; checkout</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enter your details for the invoice, choose Cryptomus or Stripe, and generate your payment link.
                </p>

                <form onSubmit={handleCheckoutSubmit} className="mt-7 space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="checkout-name" className="mb-2 block text-sm font-bold text-ink">
                        Full name <span className={theme.text}>*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="checkout-email" className="mb-2 block text-sm font-bold text-ink">
                        Email for invoice <span className={theme.text}>*</span>
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@company.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="mb-2 block text-sm font-bold text-ink">
                      Phone or Telegram <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <input
                      id="checkout-phone"
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+1 555 123 4567"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <span className="mb-3 block text-sm font-bold text-ink">
                      Select payment method <span className={theme.text}>*</span>
                    </span>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {CHECKOUT_PAYMENT_METHODS.map((method) => {
                        const meta = METHOD_META[method];
                        const MethodIcon = meta.icon;
                        const active = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={cn(
                              "flex flex-col items-start rounded-[14px] border-2 border-ink p-4 text-left transition-all",
                              active
                                ? cn(theme.fill, "shadow-nb-sm")
                                : "bg-paper text-ink hover:bg-white",
                            )}
                          >
                            <div className="flex w-full items-center justify-between">
                              <MethodIcon className="size-5" strokeWidth={2.25} aria-hidden="true" />
                              <span className="rounded-full border border-ink bg-cream px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-[0.06em] text-ink">
                                {meta.badge}
                              </span>
                            </div>
                            <span className="mt-3 font-display text-base tracking-[-0.02em]">
                              {meta.label}
                            </span>
                            <span className="mt-1 text-xs font-medium opacity-85">
                              {meta.subtitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#C2262E] bg-[#FFF5F5] p-3.5 text-sm font-semibold text-[#C2262E]"
                    >
                      <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                      <ShieldCheck className="size-4 text-ink" strokeWidth={2.25} aria-hidden="true" />
                      Server-verified pricing &bull; Instant invoice on payment
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting || !orderValid}
                      className={cn("w-full sm:w-auto", theme.ctaButton)}
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                          Generating link…
                        </>
                      ) : (
                        <>
                          Pay {formatPrice(totalUsd)} with {METHOD_META[paymentMethod].label}
                          <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>

                {/* Generated Payment URL & Live Status Tracker */}
                {invoice && !isPaid && (
                  <div className={cn("mt-8 rounded-[16px] border-2 border-ink p-5", theme.soft)}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-eyebrow text-ink">Payment link ready</p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          Invoice <span className="font-mono">{invoice.id}</span> &bull; Status:{" "}
                          <span className="uppercase">{invoice.status}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void fetchInvoiceStatus(invoice.id)}
                        disabled={checkingStatus}
                        className={buttonClasses({ variant: "secondary", size: "sm" })}
                      >
                        <RefreshCw
                          className={cn("size-3.5", checkingStatus && "animate-spin")}
                          aria-hidden="true"
                        />
                        Check status
                      </button>
                    </div>

                    {invoice.paymentUrl && (
                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <a
                          href={invoice.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClasses({ variant: "dark", size: "md" })}
                        >
                          Open payment page
                          <ExternalLink className="size-4" strokeWidth={2.5} aria-hidden="true" />
                        </a>
                        <span className="text-xs font-semibold text-ink/80">
                          Auto-checking every 5 seconds. Your invoice will be emailed once paid.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Contact / End Message Form */}
        <div className="mt-16 border-t-2 border-ink pt-16">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Sticker tone={theme.stickerTone}>Section 03 &bull; Need help?</Sticker>
              <h2 className="mt-5 text-h2 text-ink">
                Questions about <em className={theme.text}>{service.name}?</em>
              </h2>
              <p className="mt-4 text-lead text-muted">
                Send us a message directly from here—our team replies by email and Telegram.
              </p>

              <div className="mt-8 space-y-3 border-t-2 border-ink pt-6">
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex items-center gap-3 font-bold text-ink hover:underline"
                >
                  <Mail className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  {CONTACT.email}
                </a>
                <a
                  href={`https://t.me/${CONTACT.telegram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 font-bold text-ink hover:underline"
                >
                  <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  @{CONTACT.telegram}
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className={cn(
                  "rounded-[20px] border-2 border-ink bg-cream p-6 sm:p-9",
                  theme.accentShadow,
                )}
              >
                <ContactForm initialService={service.slug} />
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Same-theme Payment Successful Popup */}
      <dialog
        ref={successDialogRef}
        aria-labelledby="payment-success-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className={cn(
          "m-auto w-[min(92vw,500px)] rounded-[22px] border-2 border-ink bg-cream p-0 text-ink backdrop:bg-ink/50",
          theme.accentShadow,
        )}
      >
        <div className={cn("h-3 border-b-2 border-ink", theme.dot)} aria-hidden="true" />
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={() => successDialogRef.current?.close()}
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border-2 border-ink bg-cream hover:bg-white"
            aria-label="Close"
          >
            <X className="size-4" strokeWidth={2.75} aria-hidden="true" />
          </button>

          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-mint px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-ink shadow-nb-sm">
            <CheckCircle2 className="size-4" strokeWidth={2.75} aria-hidden="true" />
            Payment Successful
          </span>

          <h2 id="payment-success-title" className="mt-4 text-h3 text-ink">
            Order confirmed!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {emailSent
              ? `We've sent your payment confirmation and invoice to ${customerEmail || "your email"}.`
              : "Your payment is verified. Our team will reach out shortly to start onboarding."}
          </p>

          {invoice && (
            <div className="mt-5 space-y-2 rounded-[14px] border-2 border-ink bg-paper p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted">Invoice ID</span>
                <span className="font-mono font-bold">{invoice.id}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted">Service</span>
                <span className="font-bold">{service.name}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted">Plan</span>
                <span className="text-right font-bold">
                  {isBulkMode
                    ? `Bulk (${bulkSummaryLabel})`
                    : cart.map((c) => `${c.quantity}× ${c.planName}`).join(", ") || selectedPlan.name}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t-2 border-ink/15 pt-2">
                <span className="font-bold">Total Paid</span>
                <span className={cn("font-display text-lg", theme.text)}>
                  {formatPrice(invoice.amount)} {invoice.currency}
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/services/${service.slug}`}
              className={buttonClasses({ variant: "primary", size: "md", className: theme.ctaButton })}
            >
              Back to {service.name}
              <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => successDialogRef.current?.close()}
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              Close
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
