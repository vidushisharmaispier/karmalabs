import { SHOW_USERNAMES, type RedditAccount } from "@/data/reddit-accounts";
import { cn } from "@/lib/utils";
import { ScreenshotZoom } from "./screenshot-zoom";

/**
 * One account: its profile screenshot with a yellow "X+ Year Old" label,
 * as in the original preview collage. Click to see it full size.
 */
export function AccountCard({
  account,
  index,
  added,
}: {
  account: RedditAccount;
  index: number;
  /** e.g. "Added today", "Added 3 days ago". */
  added?: string;
}) {
  const ageLabel = `${account.ageYears}+ Year Old`;
  return (
    <article className="group relative rounded-[16px] border-2 border-white/15 bg-ink-2 p-2 pt-7 transition-[border-color,translate] duration-200 hover:-translate-y-1 hover:border-white/40 sm:p-2.5 sm:pt-8">
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/3 whitespace-nowrap rounded-[8px] border-2 border-ink bg-yellow px-3.5 py-1 font-display text-[1.2rem] leading-tight tracking-[-0.02em] text-ink shadow-[4px_4px_0_0_#000] transition-transform duration-200 group-hover:rotate-0",
          index % 2 === 0 ? "-rotate-3" : "rotate-2",
        )}
      >
        {ageLabel}
      </span>
      <div className="rounded-[12px] border-2 border-ink bg-cream p-1">
        <ScreenshotZoom
          src={account.screenshot.src}
          width={account.screenshot.width}
          height={account.screenshot.height}
          alt={SHOW_USERNAMES ? `Reddit profile of u/${account.username}` : `Reddit profile, ${account.ageYears}+ years old`}
          priority={index < 3}
        />
      </div>
      <div className="flex min-h-7 items-center justify-between gap-3 px-1.5 pt-2.5">
        <span className="inline-flex items-center gap-2 text-[0.8rem] font-bold text-white/80">
          <span aria-hidden="true" className={cn("size-2 rounded-full", added === "Added today" ? "bg-mint" : "bg-white/40")} />
          {added ?? "\u00a0"}
        </span>
        <span className="text-[0.8rem] font-semibold text-white/55">{account.karma} karma</span>
      </div>
    </article>
  );
}
