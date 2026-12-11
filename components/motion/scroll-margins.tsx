"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { m, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionEntry {
  id: string;
  label: string;
  el: HTMLElement;
}

const PILLARS = [
  { label: "01", name: "Community", color: "bg-red" },
  { label: "02", name: "Intelligence", color: "bg-blue" },
  { label: "03", name: "Automation", color: "bg-yellow" },
] as const;

/**
 * Wide-screen scrollytelling side rails (visible at >=1540px where Container
 * leaves generous outer margins). Shows live section chapters on the left
 * and scroll-driven Karma Labs markers + back-to-top on the right.
 */
export function ScrollMargins() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const rotateBadge = useTransform(smoothProgress, [0, 1], [0, 180]);
  const parallaxY = useTransform(smoothProgress, [0, 1], [24, -24]);

  const [sections, setSections] = useState<SectionEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [percent, setPercent] = useState(0);

  // Discover main sections / headings on route change
  useEffect(() => {
    const collect = () => {
      const main = document.getElementById("main");
      if (!main) return;

      const candidates = Array.from(main.querySelectorAll<HTMLElement>("section, [data-scroll-section]"));
      const entries: SectionEntry[] = [];

      candidates.forEach((el, idx) => {
        const heading = el.querySelector("h1, h2");
        const rawText = heading?.textContent?.trim() ?? "";
        const label = rawText.length > 26 ? `${rawText.slice(0, 24)}…` : rawText;
        if (!label) return;
        const id = el.id || `section-${idx + 1}`;
        entries.push({ id, label, el });
      });

      setSections(entries.slice(0, 7));
      setActiveIndex(0);
    };

    const timer = window.setTimeout(collect, 120);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Track active section and scroll percentage
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      setPercent(Math.round(v * 100));
      if (sections.length === 0) return;

      const viewportMid = window.innerHeight * 0.38;
      let current = 0;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          current = i;
        }
      }
      setActiveIndex(current);
    });
    return () => unsub();
  }, [scrollYProgress, sections]);

  const activePillar = PILLARS[activeIndex % PILLARS.length];

  return (
    <div aria-hidden="true" className="pointer-events-none hidden lg:block">
      {/* LEFT RAIL: Scrollytelling chapter track + live progress */}
      <aside className="fixed left-2.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-start gap-3 2xl:left-5 2xl:gap-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-2.5 py-1 shadow-nb-sm">
          <span className={cn("size-2 rounded-full border border-ink", activePillar.color)} />
          <span className="font-mono text-[10px] font-bold tracking-[0.08em] text-ink">
            {String(percent).padStart(2, "0")}%
          </span>
        </div>

        <div className="flex items-stretch gap-3">
          {/* Vertical progress bar */}
          <div className="relative w-2 overflow-hidden rounded-full border-2 border-ink bg-cream">
            <m.div
              className={cn("w-full origin-top", activePillar.color)}
              style={{ height: "100%", scaleY: smoothProgress }}
            />
          </div>

          {/* Section chapters */}
          {sections.length > 0 && (
            <ul className="pointer-events-auto flex flex-col justify-between gap-2.5 py-0.5">
              {sections.map((sec, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={`${sec.id}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => sec.el.scrollIntoView({ behavior: "smooth", block: "start" })}
                      className={cn(
                        "group flex items-center gap-2 text-left transition-opacity",
                        isActive ? "opacity-100" : "opacity-45 hover:opacity-85",
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 shrink-0 rotate-45 border border-ink transition-transform",
                          isActive ? cn(activePillar.color, "scale-125") : "bg-cream",
                        )}
                      />
                      <span className="hidden max-w-[92px] truncate font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-ink 2xl:inline">
                        {sec.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* RIGHT RAIL: Parallax Karma Labs geometric markers + Back to top */}
      <aside className="fixed right-2.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-3 2xl:right-5 2xl:gap-4">
        <m.div
          style={{ y: parallaxY }}
          className="flex flex-col items-center gap-3"
        >
          {/* Rotating 3-pillar diamond badge */}
          <m.div
            style={{ rotate: rotateBadge }}
            className="grid size-10 place-items-center rounded-[10px] border-2 border-ink bg-cream shadow-nb-sm"
          >
            <span className="grid grid-cols-2 gap-0.5">
              <span className="size-2 rounded-full border border-ink bg-red" />
              <span className="size-2 rounded-full border border-ink bg-blue" />
              <span className="size-2 rounded-full border border-ink bg-yellow" />
              <span className="size-2 rounded-full border border-ink bg-ink" />
            </span>
          </m.div>

          {/* Vertical editorial label */}
          <div className="rounded-full border-2 border-ink bg-cream px-1.5 py-3 shadow-nb-sm">
            <span
              className="block font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ink/70"
              style={{ writingMode: "vertical-rl" }}
            >
              KARMA LABS &bull; {activePillar.name}
            </span>
          </div>
        </m.div>

        {/* Back to top button when scrolled */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={cn(
            "pointer-events-auto grid size-9 place-items-center rounded-full border-2 border-ink bg-yellow text-ink shadow-nb-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-nb",
            percent >= 12 ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-90",
          )}
          title="Back to top"
        >
          <ArrowUp className="size-4" strokeWidth={2.75} />
        </button>
      </aside>
    </div>
  );
}
