import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Service } from "@/data/services";
import { getCategory, getServiceTheme } from "@/data/categories";
import { SERVICE_LINKS } from "@/lib/constants";
import { Icon } from "@/components/ui/icon";
import { PaymentButton } from "./payment-cta";
import { formatPrice, startingPrice } from "@/lib/payments";
import { cn } from "@/lib/utils";

/**
 * Service / product card: a thin pillar-coloured strip, a coloured icon tile,
 * name, description, key capabilities and the two actions. The whole card
 * links to the detail page; "Get started" sits above that link.
 */
export function ServiceCard({
  service,
  index,
  className,
}: {
  service: Service;
  /** Optional number shown top-right, e.g. 1 → "01". */
  index?: number;
  /** Kept for compatibility; colour always follows the pillar. */
  tone?: string;
  className?: string;
}) {
  const theme = getServiceTheme(service.slug);
  const category = getCategory(service.category);
  const details = SERVICE_LINKS[service.key].details;
  const isProduct = service.kind === "product";
  const from = startingPrice(service.pricing);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[18px] border-2 border-ink bg-cream shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb-md",
        className,
      )}
    >
      <div aria-hidden="true" className={cn("h-2.5 border-b-2 border-ink", theme.dot)} />

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <span
            className={cn(
              "grid size-12 place-items-center rounded-[12px] border-2 border-ink shadow-nb-sm transition-transform duration-200 group-hover:-rotate-3",
              theme.fill,
            )}
          >
            <Icon name={service.icon} className="size-[22px]" />
          </span>
          {index !== undefined && (
            <span className="font-display text-[1.6rem] leading-none text-ink/15">{String(index).padStart(2, "0")}</span>
          )}
        </div>

        <p className={cn("text-eyebrow mt-6", theme.text)}>{isProduct ? service.productType : category.name}</p>
        <h3 className="mt-2 text-[clamp(1.35rem,1.2rem+0.45vw,1.6rem)] leading-[1.1] tracking-[-0.03em] text-ink">
          <Link href={details} className="card-link after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {service.name}
          </Link>
        </h3>
        <p className="mt-3 text-[0.97rem] leading-relaxed text-muted">{service.summary}</p>
        {from !== undefined && (
          <p className="mt-4 text-sm font-semibold text-muted">
            From <span className="font-display text-[1.25rem] tracking-[-0.03em] text-ink">{formatPrice(from)}</span>
          </p>
        )}

        <ul className="mt-5 space-y-1.5">
          {service.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2 text-[0.9rem] font-bold text-ink">
              <span aria-hidden="true" className={cn("shrink-0", theme.text)}>
                ↳
              </span>
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4 border-t-2 border-ink/10 pt-5">
          <span className="inline-flex items-center gap-1.5 text-[0.9rem] font-extrabold text-ink underline decoration-2 underline-offset-[5px] group-hover:decoration-red">
            Explore {isProduct ? "product" : "service"}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.75} aria-hidden="true" />
          </span>
          <PaymentButton serviceKey={service.key} variant="secondary" size="sm" className="relative z-10" />
        </div>
        </div>
      </div>

      {/* Focus ring for the card-wide link */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] outline-3 outline-offset-2 outline-blue opacity-0 group-has-[.card-link:focus-visible]:opacity-100"
      />
    </article>
  );
}
