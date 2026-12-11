import type { Service } from "@/data/services";
import { ServiceCard } from "@/components/services/service-card";

/** Products use the same bold card, with an ink header and yellow icon tile. */
export function ProductCard({ product, index, className }: { product: Service; index?: number; className?: string }) {
  return <ServiceCard service={product} index={index} className={className} />;
}
