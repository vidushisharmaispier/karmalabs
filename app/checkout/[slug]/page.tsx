import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, services } from "@/data/services";
import { CheckoutView } from "@/components/checkout/checkout-view";

export function generateStaticParams() {
  return services
    .filter((s) => Boolean(s.pricing && s.pricing.plans.length > 0))
    .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Checkout" };
  return {
    title: `${service.name} Checkout`,
    description: `Complete your ${service.name} order with Cryptomus or Stripe.`,
  };
}

export default async function ServiceCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ plan?: string | string[]; invoice?: string | string[]; mode?: string | string[] }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service || !service.pricing || service.pricing.plans.length === 0) {
    notFound();
  }

  const query = await searchParams;
  const plan = typeof query.plan === "string" ? query.plan : undefined;
  const invoice = typeof query.invoice === "string" ? query.invoice : undefined;
  const mode = query.mode === "bulk" && service.pricing.bulkOrder ? "bulk" : undefined;

  return (
    <CheckoutView
      service={service}
      initialPlanKey={plan}
      initialInvoiceId={invoice}
      initialMode={mode}
    />
  );
}
