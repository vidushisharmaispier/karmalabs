import type { Metadata } from "next";
import { ClipboardCheck, Info, Mail, Send } from "lucide-react";
import { getService } from "@/data/services";
import { CONTACT } from "@/lib/constants";
import { Container } from "@/components/ui/container";
import { Sticker } from "@/components/ui/section-heading";
import { ContactForm } from "@/components/contact/contact-form";
import { describePlan } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell Karma Labs what you're building and we'll help you find the right solution.",
};

const NEXT_STEPS = [
  { title: "We read your message", body: "Someone from the team reviews your goals and the service you chose.", bg: "bg-red text-white" },
  { title: "We reply with a recommendation", body: "You get a suggested approach, scope and next steps by email.", bg: "bg-blue text-white" },
  { title: "You decide", body: "If it’s a fit, we get you started. If not, we’ll tell you.", bg: "bg-yellow text-ink" },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[]; intent?: string | string[]; plan?: string | string[] }>;
}) {
  const params = await searchParams;
  const serviceSlug = typeof params.service === "string" ? params.service : "";
  const intent = typeof params.intent === "string" ? params.intent : "";
  const service = serviceSlug ? getService(serviceSlug) : undefined;
  const gettingStarted = intent === "get-started" && service;
  // "slug/plan" or "slug/plan+addon", from a "Make a payment" or "Book an order" button
  const planKey = typeof params.plan === "string" ? params.plan : "";
  const order = service ? describePlan(planKey, service.slug) : undefined;
  const plan = order;
  const planPrice = order?.price;
  const planLabel = order?.label ?? "";
  const booking = intent === "book" && service && order;

  return (
    <section className="relative isolate overflow-x-clip bg-ink pb-24 pt-32 text-white sm:pt-36 lg:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />

      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="animate-rise">
              <Sticker>Contact</Sticker>
            </div>
            <h1 className="animate-rise mt-6 text-display text-white" style={{ animationDelay: "60ms" }}>
              Let&rsquo;s find
              <br />
              <em className="text-red">the right solution.</em>
            </h1>
            <p className="animate-rise mt-6 max-w-md text-lead text-white/70" style={{ animationDelay: "120ms" }}>
              Tell us what you&rsquo;re building. We&rsquo;ll recommend the services or products that fit, and how to start.
            </p>

            <ol className="animate-rise mt-12 space-y-5" style={{ animationDelay: "180ms" }}>
              {NEXT_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full border-2 border-white/80 font-display text-sm ${s.bg}`}>
                    {i + 1}
                  </span>
                  <div>
                    <h2 className="text-lg leading-tight tracking-[-0.02em] text-white">{s.title}</h2>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-white/65">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            {(CONTACT.email || CONTACT.telegram) && (
              <div className="mt-12 space-y-3 border-t-2 border-white/15 pt-8">
                {CONTACT.email && (
                  <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 font-bold text-white hover:text-yellow hover:underline">
                    <Mail className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    {CONTACT.email}
                  </a>
                )}
                {CONTACT.telegram && (
                  <a
                    href={`https://t.me/${CONTACT.telegram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 font-bold text-white hover:text-yellow hover:underline"
                  >
                    <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />@{CONTACT.telegram}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div
              className="animate-rise rounded-[16px] border-2 border-ink bg-cream p-6 text-ink shadow-[8px_8px_0_0_#D63D52] sm:p-9"
              style={{ animationDelay: "160ms" }}
            >
              {booking && (
                <div className="mb-8 flex gap-3 rounded-[12px] border-2 border-ink bg-yellow-soft p-4 text-sm font-medium leading-relaxed text-ink">
                  <ClipboardCheck className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <p>
                    You&rsquo;re booking <span className="font-extrabold">{order.label}</span> ($
                    {order.price.toLocaleString("en-US")}) from <span className="font-extrabold">{service.name}</span>. Pick your
                    niche, tell us where it should go, and send. We&rsquo;ll confirm your order by email.
                  </p>
                </div>
              )}
              {gettingStarted && !booking && (
                <div className="mb-8 flex gap-3 rounded-[12px] border-2 border-ink bg-yellow-soft p-4 text-sm font-medium leading-relaxed text-ink">
                  <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <p>
                    You&rsquo;re inquiring about <span className="font-extrabold">{service.name}</span>.
                    {plan && planPrice !== undefined ? (
                      <>
                        {" "}
                        Selected plan: <span className="font-extrabold">{planLabel}</span> (${planPrice.toLocaleString("en-US")}).
                      </>
                    ) : null}{" "}
                    Send your details below and we&rsquo;ll help you get started.
                  </p>
                </div>
              )}
              <ContactForm
                key={`${service?.slug ?? "none"}-${planKey}`}
                initialService={service?.slug ?? ""}
                initialMessage={
                  booking
                    ? `I'd like to book ${planLabel} ($${order.price.toLocaleString("en-US")}).\n\nWhere it should go (subreddit or thread link): \nWhat to mention (brand, link, key points): `
                    : plan && planPrice !== undefined
                      ? `I'd like to order ${service?.name}: ${planLabel} ($${planPrice.toLocaleString("en-US")}).`
                      : ""
                }
                initialPlan={order ? planKey : ""}
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
