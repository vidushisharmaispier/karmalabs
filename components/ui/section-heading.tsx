import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "red" | "blue" | "yellow" | "cream";

/**
 * Section header in the original site's style: a small uppercase eyebrow,
 * a heavy Archivo Black title, and an optional italic accent line in colour.
 * "split" puts the description on the right on large screens.
 */
export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  layout = "split",
  as: Tag = "h2",
  invert = false,
  accentTone,
  className,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Second line, set in coloured italics. */
  accent?: ReactNode;
  description?: ReactNode;
  layout?: "split" | "stacked";
  as?: "h1" | "h2";
  /** For dark or saturated section backgrounds. */
  invert?: boolean;
  accentTone?: Tone;
  className?: string;
  id?: string;
}) {
  const accentClass = {
    red: "text-red",
    blue: "text-blue",
    yellow: "text-yellow",
    cream: "text-cream",
  }[accentTone ?? (invert ? "yellow" : "blue")];

  return (
    <div
      className={cn(
        layout === "split" ? "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10" : "flex max-w-3xl flex-col gap-5",
        className,
      )}
    >
      <div className={cn(layout === "split" && "lg:col-span-7")}>
        {eyebrow ? (
          <p className={cn("text-eyebrow mb-5", invert ? "text-yellow" : "text-red")}>{eyebrow}</p>
        ) : null}
        <Tag id={id} className={cn("text-h2", invert ? "text-white" : "text-ink")}>
          {title}
          {accent ? (
            <>
              <br />
              <em className={accentClass}>{accent}</em>
            </>
          ) : null}
        </Tag>
      </div>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-lead",
            invert ? "text-white/85" : "text-muted",
            layout === "split" && "lg:col-span-5 lg:pb-2",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** A word or phrase knocked out in a tilted colour block, as in the original hero. */
export function Mark({
  children,
  tone = "red",
  tilt = 0,
  className,
}: {
  children: ReactNode;
  tone?: "red" | "blue" | "yellow";
  tilt?: -1 | 0 | 1;
  className?: string;
}) {
  const tones = { red: "bg-red text-white", blue: "bg-blue text-white", yellow: "bg-yellow text-ink" } as const;
  const tilts = { [-1]: "-rotate-[1.5deg]", 0: "", 1: "rotate-[1deg]" } as const;
  return (
    <span
      className={cn(
        "inline-block border-2 border-ink px-[0.14em] pb-[0.04em] pt-[0.02em] shadow-[4px_4px_0_0_#111315] [box-decoration-break:clone]",
        tones[tone],
        tilts[tilt],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A small sticker-style label in a bordered pill. */
export function Sticker({
  children,
  tone = "yellow",
  className,
}: {
  children: ReactNode;
  tone?: Tone | "white";
  className?: string;
}) {
  const tones = {
    yellow: "bg-yellow text-ink",
    red: "bg-red text-white",
    blue: "bg-blue text-white",
    cream: "bg-cream text-ink",
    white: "bg-cream text-ink",
  } as const;
  return (
    <span
      className={cn(
        "text-eyebrow inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 shadow-nb-sm",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
