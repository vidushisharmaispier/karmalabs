"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { getOrderStops, MONO, type OrderStop } from "./order-steps";

/**
 * "How to place an order" drawn as a metro line: four stations, one colour
 * each. When it scrolls into view the line draws itself and the stations
 * light up in order, once.
 */
export function OrderLine({
  commentPrice,
  postPrice,
  maxAge,
  className,
}: {
  commentPrice: number;
  postPrice: number;
  maxAge: number;
  className?: string;
}) {
  const stops = getOrderStops({ commentPrice, postPrice, maxAge });
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const gradient = `linear-gradient(var(--dir), ${stops.map((s) => s.color).join(", ")})`;

  return (
    <div
      ref={ref}
      data-shown={shown}
      className={cn(
        "group relative overflow-hidden rounded-[24px] border-2 border-white/15 bg-[#0c0d0e] p-5 sm:p-8 lg:p-10",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-light opacity-60" />

      {/* Line badge, like a metro sign */}
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-[12px] border-2 border-ink bg-yellow font-display text-lg text-ink shadow-[3px_3px_0_0_#000]">
            KL
          </span>
          <div>
            <p className="font-display text-[1.05rem] uppercase leading-none tracking-[-0.01em] text-white">The order line</p>
            <p className={cn(MONO, "mt-1.5 text-[0.75rem] uppercase tracking-[0.1em] text-white/50")}>4 stops · chat to live link</p>
          </div>
        </div>
        <p className={cn(MONO, "inline-flex items-center gap-2 rounded-full border-2 border-mint/40 bg-mint/10 px-3 py-1.5 text-[0.75rem] font-bold uppercase tracking-[0.08em] text-mint")}>
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-mint" />
          </span>
          Accepting orders
        </p>
      </div>

      {/* Wide screens: a horizontal line */}
      <div className="relative mt-12 hidden lg:block">
        <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[37px] h-[10px] rounded-full bg-white/10" />
        <div
          aria-hidden="true"
          style={{ backgroundImage: gradient.replace("var(--dir)", "90deg") }}
          className="absolute left-[12.5%] right-[12.5%] top-[37px] h-[10px] origin-left scale-x-0 rounded-full transition-transform duration-[1600ms] ease-[cubic-bezier(.2,.7,.2,1)] group-data-[shown=true]:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none"
        />
        <ol className="relative grid grid-cols-4 gap-5">
          {stops.map((stop, i) => (
            <li key={stop.name} className="flex flex-col items-center text-center">
              <Station stop={stop} index={i} />
              <p className="mt-5 font-display text-[1.15rem] uppercase leading-none tracking-[-0.01em]" style={{ color: stop.color }}>
                {stop.name}
              </p>
              <p className={cn(MONO, "mt-2 text-[0.7rem] uppercase tracking-[0.12em] text-white/45")}>
                Stop {String(i + 1).padStart(2, "0")} · {stop.stage}
              </p>
              <Platform stop={stop} className="mt-6 text-left" />
            </li>
          ))}
        </ol>
      </div>

      {/* Phones and tablets: the same line, running down */}
      <div className="relative mt-10 lg:hidden">
        <div aria-hidden="true" className="absolute bottom-6 left-[27px] top-6 w-[8px] rounded-full bg-white/10" />
        <div
          aria-hidden="true"
          style={{ backgroundImage: gradient.replace("var(--dir)", "180deg") }}
          className="absolute bottom-6 left-[27px] top-6 w-[8px] origin-top scale-y-0 rounded-full transition-transform duration-[1600ms] ease-[cubic-bezier(.2,.7,.2,1)] group-data-[shown=true]:scale-y-100 motion-reduce:scale-y-100 motion-reduce:transition-none"
        />
        <ol className="relative">
        {stops.map((stop, i) => (
          <li key={stop.name} className="relative pb-8 pl-[80px] last:pb-0">
            <div className="absolute left-0 top-0">
              <Station stop={stop} index={i} small />
            </div>
            <p className="pt-1 font-display text-[1.1rem] uppercase leading-none tracking-[-0.01em]" style={{ color: stop.color }}>
              {stop.name}
            </p>
            <p className={cn(MONO, "mt-2 text-[0.7rem] uppercase tracking-[0.12em] text-white/45")}>
              Stop {String(i + 1).padStart(2, "0")} · {stop.stage}
            </p>
            <Platform stop={stop} className="mt-4" />
          </li>
        ))}
        </ol>
      </div>
    </div>
  );
}

function Station({ stop, index, small = false }: { stop: OrderStop; index: number; small?: boolean }) {
  return (
    <span
      style={{ borderColor: stop.color, color: stop.color, transitionDelay: `${300 + index * 380}ms` }}
      className={cn(
        MONO,
        "relative z-10 grid place-items-center rounded-full border-[5px] bg-ink font-bold",
        "scale-75 opacity-40 transition-[transform,opacity,box-shadow] duration-500",
        "group-data-[shown=true]:scale-100 group-data-[shown=true]:opacity-100 group-data-[shown=true]:shadow-[0_0_0_8px_rgba(255,255,255,0.06)]",
        "motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none",
        small ? "size-[62px] text-lg" : "size-[84px] text-2xl",
      )}
    >
      {String(index + 1).padStart(2, "0")}
    </span>
  );
}

function Platform({ stop, className }: { stop: OrderStop; className?: string }) {
  return (
    <div
      className={cn("w-full rounded-[14px] border-2 border-white/12 bg-ink-2 p-5", className)}
      style={{ borderTopColor: stop.color, borderTopWidth: 4 }}
    >
      <h3 className="text-[1.05rem] leading-snug tracking-[-0.01em] text-white">{stop.title}</h3>
      <p className="mt-2 text-[0.92rem] leading-relaxed text-white/70">{stop.body}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {stop.chips.map(({ icon: Icon, label, href }) => {
          const chip = (
            <>
              <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
              {label}
            </>
          );
          const cls = cn(
            MONO,
            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[7px] border-2 px-2 py-1 text-[0.75rem] font-bold",
          );
          return (
            <li key={label}>
              {href ? (
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={cn(cls, "text-white hover:bg-white/10")}
                  style={{ borderColor: stop.color }}
                >
                  {chip}
                </a>
              ) : (
                <span className={cn(cls, "border-white/15 text-white/85")}>{chip}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
