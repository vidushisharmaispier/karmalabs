import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LabMark, MascotFace } from "@/components/brand/logo";

type Tone = "red" | "blue" | "yellow" | "white";

const headerTone: Record<Tone, string> = {
  red: "bg-red text-white",
  blue: "bg-blue text-white",
  yellow: "bg-yellow text-ink",
  white: "bg-cream text-ink",
};

/** App window chrome used by every product mockup. */
export function MockWindow({
  title,
  status,
  tone = "white",
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  status?: ReactNode;
  tone?: Tone;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-[16px] border-2 border-ink bg-cream shadow-nb", className)}>
      <div
        className={cn(
          "flex h-11 items-center justify-between gap-3 border-b-2 border-ink px-3",
          headerTone[tone],
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <LabMark />
          <span className="truncate text-[12.5px] font-extrabold tracking-[-0.01em]">{title}</span>
        </div>
        {status ? <div className="shrink-0 text-[11px] font-medium">{status}</div> : null}
      </div>
      <div className={cn("p-3.5", bodyClassName)}>{children}</div>
    </div>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-block size-2.5 rounded-full border-[1.5px] border-ink bg-mint", className)}
      aria-hidden="true"
    />
  );
}

export function Chip({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "red" | "blue" | "yellow" | "ready" | "ink";
  className?: string;
}) {
  const tones = {
    neutral: "bg-cream text-ink",
    red: "bg-red-soft text-ink",
    blue: "bg-blue-soft text-ink",
    yellow: "bg-yellow text-ink",
    ready: "bg-mint text-ink",
    ink: "bg-ink text-white",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-ink px-2 font-mono text-[10.5px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Placeholder text line. */
export function Line({ className }: { className?: string }) {
  return <div className={cn("h-2 rounded-full bg-ink/12", className)} aria-hidden="true" />;
}

/** A chunky progress / score bar. Width is controlled by the child. */
export function Track({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("h-3 overflow-hidden rounded-full border-[1.5px] border-ink bg-cream", className)}>
      {children}
    </div>
  );
}

export function Avatar({
  className,
  tone = "red",
  label,
}: {
  className?: string;
  tone?: "red" | "blue" | "yellow" | "neutral" | "brand";
  label?: string;
}) {
  if (tone === "brand") {
    return <MascotFace className={cn("size-6", className)} />;
  }
  const tones = {
    red: "bg-red text-white",
    blue: "bg-blue text-white",
    yellow: "bg-yellow text-ink",
    neutral: "bg-cream text-ink",
  } as const;
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-ink text-[10px] font-bold",
        tones[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
