import { getService, type Service } from "@/data/services";

export interface PlanSummary {
  service: Service;
  /** e.g. "Comments and replies" or "Basic, 500 installs, with keyword research" */
  label: string;
  price: number;
}

/**
 * Reads a plan key like "reddit-comments-replies/comments" (or
 * "slug/plan+addon") and returns the plan's name and price from
 * data/services.ts. Returns undefined for anything that isn't a real plan,
 * so a visitor can't put their own price in a link.
 */
export function describePlan(planKey: string, serviceSlug?: string): PlanSummary | undefined {
  if (!planKey) return undefined;
  const [slug, rest = ""] = planKey.split("/");
  if (serviceSlug && slug !== serviceSlug) return undefined;
  const service = getService(slug);
  if (!service) return undefined;

  const withAddon = rest.endsWith("+addon");
  const plan = service.pricing?.plans.find((p) => p.id === rest.replace("+addon", ""));
  if (!plan) return undefined;

  const price = withAddon && plan.addonPrice !== undefined ? plan.addonPrice : plan.price;
  const addon = service.pricing?.addon;
  const label = [plan.name, plan.quantity, addon ? (withAddon ? addon.on : addon.off).toLowerCase() : null]
    .filter(Boolean)
    .join(", ");

  return { service, label, price };
}
