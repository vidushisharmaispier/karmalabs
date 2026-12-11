import Link from "next/link";
import { services } from "@/data/services";
import { categoryTheme } from "@/data/categories";
import { cn } from "@/lib/utils";

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {services.map((s) => (
        <li key={s.slug} className="flex items-center">
          <Link
            href={`/services/${s.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="inline-flex h-14 items-center gap-3 px-5 text-base font-bold tracking-[-0.02em] text-white transition-colors hover:text-yellow"
          >
            <span className={cn("size-3 rotate-45 border-[1.5px] border-white", categoryTheme[s.category].fill)} aria-hidden="true" />
            {s.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Every service and product on a moving ink band, right under the hero. */
export function ServiceIndex() {
  return (
    <nav aria-label="Services and products" className="group overflow-hidden border-y-2 border-ink bg-ink">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:overflow-x-auto">
        <Row />
        <Row hidden />
      </div>
    </nav>
  );
}
