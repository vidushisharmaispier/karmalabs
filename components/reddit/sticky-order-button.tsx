"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ClipboardCheck } from "lucide-react";
import { SHOW_CHAT_WIDGET } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { BookOrderButton } from "./book-order-button";

/**
 * A "Place Reddit order" button pinned to the bottom of the screen. It shows
 * once the page's own order button (`heroId`) has scrolled away.
 *
 * With `targetId` it scrolls to that section, and hides while the section is
 * on screen. With `order` it opens the order ticket instead.
 */
export function StickyOrderButton({
  heroId,
  targetId,
  order,
  fromPrice,
}: {
  heroId: string;
  targetId?: string;
  order?: { commentPrice: number; postPrice: number; maxAge: number };
  fromPrice: number;
}) {
  const [heroVisible, setHeroVisible] = useState(true);
  const [targetVisible, setTargetVisible] = useState(false);
  // Rendered into <body>, so the page's own layers (like the footer) can't cover it.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const hero = document.getElementById(heroId);
    if (hero) {
      const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting));
      io.observe(hero);
      observers.push(io);
    }
    const target = targetId ? document.getElementById(targetId) : null;
    if (target) {
      // "On screen" means a good part of the section is showing, not just its edge.
      const io = new IntersectionObserver(([e]) => setTargetVisible(e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
      io.observe(target);
      observers.push(io);
    }
    return () => observers.forEach((io) => io.disconnect());
  }, [heroId, targetId]);

  const show = !heroVisible && !targetVisible;

  const pill =
    "flex h-14 w-full items-center justify-center gap-2.5 rounded-full border-2 border-ink bg-red px-6 text-[0.95rem] font-extrabold text-white shadow-[4px_4px_0_0_#111315] transition-shadow hover:shadow-[5px_5px_0_0_#111315] sm:h-[58px] sm:w-auto sm:px-8";
  const content = (
    <>
      <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-80 motion-reduce:hidden" />
        <span className="relative inline-flex size-2.5 rounded-full border border-ink bg-mint" />
      </span>
      <ClipboardCheck className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      <span className="truncate">Place Reddit order</span>
      <span className="hidden shrink-0 rounded-full bg-ink/25 px-2.5 py-0.5 text-[0.8rem] font-bold sm:inline">from ${fromPrice}</span>
    </>
  );

  if (!mounted) return null;

  return createPortal(
    <div
      aria-hidden={!show}
      inert={!show}
      className={cn(
        // Phones: a wide bar (leaving room for the chat button when it's on).
        "fixed bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] left-3 z-40",
        SHOW_CHAT_WIDGET ? "right-[84px]" : "right-3",
        // Larger screens: a pill in the middle.
        "sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
        "transition-[opacity,transform] duration-300 motion-reduce:transition-none",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      {order ? (
        <BookOrderButton {...order} className={pill}>
          {content}
        </BookOrderButton>
      ) : (
        <a href={`#${targetId}`} className={pill}>
          {content}
        </a>
      )}
    </div>,
    document.body,
  );
}
