import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, categoryTheme } from "@/data/categories";
import type { CategoryId } from "@/data/services";
import { ButtonLink } from "@/components/ui/button";
import { Mark, Sticker } from "@/components/ui/section-heading";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export const PILLAR_ICON: Record<CategoryId, IconName> = {
  community: "messages",
  intelligence: "brain",
  automation: "workflow",
};

export function HeroSticker() {
  return (
    <Sticker tone="cream">
      <span className="flex gap-1" aria-hidden="true">
        <span className="size-2 rounded-full border-2 border-ink bg-red" />
        <span className="size-2 rounded-full border-2 border-ink bg-blue" />
        <span className="size-2 rounded-full border-2 border-ink bg-yellow" />
      </span>
      Community intelligence. Digital growth. Automation.
    </Sticker>
  );
}

/** The brief's headline with knocked-out colour blocks. */
export function HeroHeadline({ className }: { className?: string }) {
  return (
    <h1 className={cn("leading-[1.04] tracking-[-0.035em] text-ink [text-wrap:wrap]", className)}>
      Your{" "}
      <Mark tone="red" tilt={-1} className="uppercase">
        Growth
      </Mark>
      <br />
      Starts Inside The
      <br />
      <Mark tone="blue" tilt={1} className="mt-[0.14em] uppercase">
        Community.
      </Mark>
    </h1>
  );
}

export const HERO_TEXT =
  "Discover opportunities, build meaningful visibility, understand your competitors, and automate your digital operations with Karma Labs.";

export function HeroActions({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row", className)}>
      <ButtonLink href="/solutions" size="lg" arrow>
        Explore our solutions
      </ButtonLink>
      <ButtonLink href="/contact" variant="secondary" size="lg">
        Get started
      </ButtonLink>
    </div>
  );
}

/** Compact links to the three pillars. */
export function PillarTiles({ className, tileClassName }: { className?: string; tileClassName?: string }) {
  return (
    <ul className={cn("grid gap-5 sm:grid-cols-3", className)}>
      {categories.map((c) => (
        <li key={c.id}>
          <Link
            href={`/solutions#${c.anchor}`}
            className={cn(
              "group flex h-full items-center gap-4 rounded-[16px] border-2 border-ink p-5 shadow-nb transition-[translate,box-shadow] duration-150 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-nb-md",
              categoryTheme[c.id].fill,
              tileClassName,
            )}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-[16px] border-2 border-ink bg-cream text-ink shadow-nb-sm transition-transform duration-200 group-hover:-rotate-6">
              <Icon name={PILLAR_ICON[c.id]} className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-eyebrow block opacity-80">{c.number}</span>
              <span className="mt-1 block font-display text-[1.2rem] leading-[1.05] tracking-[-0.03em]">{c.name}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={3} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
