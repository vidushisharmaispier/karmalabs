import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getService } from "@/data/services";
import { products } from "@/data/products";
import { Container, Section } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceCard } from "@/components/services/service-card";
import { ProductCard } from "@/components/products/product-card";

/* The four marketing services, in order. */
const ORDER = [
  { slug: "reddit-comments-replies", tone: "red" },
  { slug: "reddit-intelligence", tone: "blue" },
  { slug: "quora-marketing", tone: "yellow" },
  { slug: "chrome-extension-installs", tone: "red" },
] as const;

export function FeaturedServices() {
  return (
    <Section id="services" aria-labelledby="services-title" className="border-b-2 border-ink bg-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
      <Container>
        <SectionHeading
          id="services-title"
          eyebrow="02 / Services"
          title="Seven ways to grow."
          accent="Where your customers talk."
          accentTone="red"
          description="Four services that build visibility and insight inside communities, and three software products that automate Telegram advertising."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {ORDER.map(({ slug }, i) => {
            const service = getService(slug);
            if (!service) return null;
            return <ServiceCard key={slug} service={service} index={i + 1} />;
          })}
        </div>

        <div className="mt-20 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-eyebrow text-blue">Software</p>
            <h3 className="mt-4 text-[clamp(1.7rem,1.3rem+1.2vw,2.4rem)] leading-[1.05] tracking-[-0.03em] text-ink">
              Products for Telegram advertising.
            </h3>
            <p className="mt-3 max-w-lg text-lead text-muted">
              Tools for the repetitive work: finding channels, funding campaigns and preparing accounts.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1.5 text-[0.9375rem] font-extrabold text-ink underline decoration-2 underline-offset-[5px] hover:decoration-red"
          >
            View all products <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i + 5} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
