import { services } from "@/data/services";
import { paymentKey } from "@/lib/payments";

export interface ResolvedPlan {
  paymentKey: string;
  serviceSlug: string;
  serviceName: string;
  planId: string;
  planName: string;
  quantity?: string;
  withAddon: boolean;
  addonLabel?: string;
  features: string[];
  amountUsd: number;
  description: string;
}

function buildPlanIndex(): Map<string, ResolvedPlan> {
  const index = new Map<string, ResolvedPlan>();

  for (const service of services) {
    if (!service.pricing) continue;
    const addonLabel = service.pricing.addon?.label;

    for (const plan of service.pricing.plans) {
      const baseKey = paymentKey(service.slug, plan.id, false);
      const qtyPart = plan.quantity ? ` (${plan.quantity})` : "";
      index.set(baseKey, {
        paymentKey: baseKey,
        serviceSlug: service.slug,
        serviceName: service.name,
        planId: plan.id,
        planName: plan.name,
        quantity: plan.quantity,
        withAddon: false,
        features: plan.features,
        amountUsd: plan.price,
        description: `${service.name} — ${plan.name}${qtyPart}`,
      });

      if (typeof plan.addonPrice === "number") {
        const addonKey = paymentKey(service.slug, plan.id, true);
        const addonText = addonLabel ? ` + ${addonLabel}` : " + Add-on";
        index.set(addonKey, {
          paymentKey: addonKey,
          serviceSlug: service.slug,
          serviceName: service.name,
          planId: plan.id,
          planName: plan.name,
          quantity: plan.quantity,
          withAddon: true,
          addonLabel,
          features: plan.features,
          amountUsd: plan.addonPrice,
          description: `${service.name} — ${plan.name}${qtyPart}${addonText}`,
        });
      }
    }
  }

  return index;
}

const PLAN_INDEX = buildPlanIndex();
const INVOICE_PLAN_CACHE = new Map<string, { plan: ResolvedPlan; customerEmail?: string; customerName?: string }>();
const MAX_CACHED_INVOICES = 1_000;

/**
 * Server-authoritative plan lookup. Never accept prices from the client.
 */
export function resolvePlan(key: string): ResolvedPlan | undefined {
  return PLAN_INDEX.get(key);
}

/**
 * Server-authoritative multi-item cart calculation for a single service.
 */
export function resolveCartItems(
  items: Array<{ paymentKey: string; quantity: number }>,
  expectedServiceSlug?: string,
): ResolvedPlan | undefined {
  if (items.length === 0) return undefined;

  let firstPlan: ResolvedPlan | undefined;
  let totalUsd = 0;
  let totalQty = 0;
  const lineDescriptions: string[] = [];

  for (const item of items) {
    const plan = PLAN_INDEX.get(item.paymentKey);
    if (!plan) return undefined;
    if (!firstPlan) firstPlan = plan;
    if (expectedServiceSlug && plan.serviceSlug !== expectedServiceSlug) return undefined;
    if (plan.serviceSlug !== firstPlan.serviceSlug) return undefined;

    totalUsd += plan.amountUsd * item.quantity;
    totalQty += item.quantity;
    const addonSuffix = plan.withAddon && plan.addonLabel ? ` + ${plan.addonLabel}` : "";
    lineDescriptions.push(`${item.quantity}× ${plan.planName}${addonSuffix}`);
  }

  if (!firstPlan) return undefined;

  return {
    paymentKey: items.length === 1 && items[0].quantity === 1 ? firstPlan.paymentKey : `${firstPlan.serviceSlug}/multi`,
    serviceSlug: firstPlan.serviceSlug,
    serviceName: firstPlan.serviceName,
    planId: "multi",
    planName: lineDescriptions.join(", "),
    quantity: `${totalQty} item${totalQty === 1 ? "" : "s"}`,
    withAddon: false,
    features: lineDescriptions,
    amountUsd: Math.round(totalUsd * 100) / 100,
    description: `${firstPlan.serviceName} — ${lineDescriptions.join(", ")}`,
  };
}

/**
 * Server-authoritative bulk order calculation for Reddit Comments & Posts.
 */
export function resolveBulkRedditPlan(
  postsQty: number,
  commentsQty: number,
): ResolvedPlan | undefined {
  const service = services.find((s) => s.slug === "reddit-comments-replies");
  const bulk = service?.pricing?.bulkOrder;
  const postsPlan = service?.pricing?.plans.find((p) => p.id === "posts");
  const commentsPlan = service?.pricing?.plans.find((p) => p.id === "comments");

  if (!service || !bulk || !postsPlan || !commentsPlan) return undefined;
  const totalQty = postsQty + commentsQty;
  if (totalQty < bulk.minQuantity) return undefined;

  const subtotal = postsQty * postsPlan.price + commentsQty * commentsPlan.price;
  const discounted = Math.round(subtotal * (1 - bulk.discountPercent / 100) * 100) / 100;

  const parts: string[] = [];
  if (postsQty > 0) parts.push(`${postsQty}× Reddit posts`);
  if (commentsQty > 0) parts.push(`${commentsQty}× Comments & replies`);

  return {
    paymentKey: "reddit-comments-replies/bulk",
    serviceSlug: service.slug,
    serviceName: service.name,
    planId: "bulk",
    planName: `Bulk Order (${parts.join(" + ")})`,
    quantity: `${totalQty} total units (${bulk.discountPercent}% bulk discount)`,
    withAddon: false,
    features: [
      ...parts,
      `${bulk.discountPercent}% bulk discount applied ($${subtotal.toLocaleString("en-US")} -> $${discounted.toLocaleString("en-US")})`,
    ],
    amountUsd: discounted,
    description: `${service.name} — Bulk Order: ${parts.join(", ")} (${bulk.discountPercent}% off)`,
  };
}

export function rememberInvoicePlan(
  invoiceId: string,
  plan: ResolvedPlan,
  customer?: { customerEmail?: string; customerName?: string },
): void {
  if (INVOICE_PLAN_CACHE.size >= MAX_CACHED_INVOICES) {
    const oldestKey = INVOICE_PLAN_CACHE.keys().next().value;
    if (oldestKey) INVOICE_PLAN_CACHE.delete(oldestKey);
  }
  INVOICE_PLAN_CACHE.set(invoiceId, {
    plan,
    customerEmail: customer?.customerEmail,
    customerName: customer?.customerName,
  });
}

export function getRememberedInvoicePlan(invoiceId: string) {
  return INVOICE_PLAN_CACHE.get(invoiceId);
}
