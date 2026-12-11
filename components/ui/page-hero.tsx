import type { ReactNode } from "react";
import { Container } from "./container";
import { Sticker } from "./section-heading";
import { cn } from "@/lib/utils";

export function PageHero({
  kicker,
  kickerTone = "yellow",
  title,
  accent,
  accentTone = "blue",
  description,
  actions,
  children,
  className,
}: {
  kicker?: ReactNode;
  kickerTone?: "yellow" | "red" | "blue" | "cream";
  title: ReactNode;
  /** Second line, set in coloured italics. */
  accent?: ReactNode;
  accentTone?: "red" | "blue";
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative isolate overflow-x-clip border-b-2 border-ink pb-16 pt-32 sm:pt-36 lg:pb-24 lg:pt-44",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink" />
      <Container>
        <div className="max-w-4xl">
          {kicker ? (
            <div className="animate-rise">
              <Sticker tone={kickerTone}>{kicker}</Sticker>
            </div>
          ) : null}
          <h1 className="animate-rise mt-7 text-display text-ink" style={{ animationDelay: "60ms" }}>
            {title}
            {accent ? (
              <>
                <br />
                <em className={accentTone === "red" ? "text-red" : "text-blue"}>{accent}</em>
              </>
            ) : null}
          </h1>
          {description ? (
            <p className="animate-rise mt-7 max-w-2xl text-lead text-muted" style={{ animationDelay: "120ms" }}>
              {description}
            </p>
          ) : null}
          {actions ? (
            <div className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "180ms" }}>
              {actions}
            </div>
          ) : null}
        </div>
        {children}
      </Container>
    </section>
  );
}
