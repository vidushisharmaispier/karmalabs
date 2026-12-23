"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A "Place Reddit order" button pinned to the bottom of the screen. It shows
 * once the hero's own button has scrolled away, and hides again while the
 * "How to place an order" section is on screen, since that section has its
 * own button. Clicking it scrolls to that section.
 *
 * `heroId` and `targetId` are element ids on the page.
 */
export function StickyOrderButton({
  heroId,
  targetId,
  fromPrice,
}: {
  heroId: string;
  targetId: string;
  fromPrice: number;
}) {
  const [heroVisible, setHeroVisible] = useState(true);
  const [targetVisible, setTargetVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    const target = document.getElementById(targetId);
    const observers: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting));
      io.observe(hero);
      observers.push(io);
    }
    if (target) {
      // "On screen" means a good part of the section is showing, not just its edge.
      const io = new IntersectionObserver(([e]) => setTargetVisible(e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
      io.observe(target);
      observers.push(io);
    }
    return () => observers.forEach((io) => io.disconnect());
  }, [heroId, targetId]);

  const show = !heroVisible && !targetVisible;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cn(
        // Phones: a wide bar that leaves room for the chat button on the right.
        "fixed bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] left-3 right-[84px] z-40",
        // Larger screens: a pill in the middle.
        "sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
        "transition-[opacity,transform] duration-300 motion-reduce:transition-none",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <a
        href={`#${targetId}`}
        className="flex h-14 items-center justify-center gap-2.5 rounded-full border-2 border-ink bg-red px-6 text-[0.95rem] font-extrabold text-white shadow-[4px_4px_0_0_#111315] transition-shadow hover:shadow-[5px_5px_0_0_#111315] sm:h-[58px] sm:px-8"
      >
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-80 motion-reduce:hidden" />
          <span className="relative inline-flex size-2.5 rounded-full border border-ink bg-mint" />
        </span>
        <ClipboardCheck className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        <span className="truncate">Place Reddit order</span>
        <span className="hidden shrink-0 rounded-full bg-ink/25 px-2.5 py-0.5 text-[0.8rem] font-bold sm:inline">
          from ${fromPrice}
        </span>
      </a>
    </div>
  );
}
