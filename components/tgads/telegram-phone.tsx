import { ArrowLeft, CheckCheck, Eye, Gem, MoreVertical, Send, Timer, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { MONO, TG, TG_WALLPAPER } from "./telegram-ui";

export interface PhoneStats {
  age: string;
  balance: string;
  spent: string;
}

/** A grey bar standing in for a line of a channel post. */
function Line({ w }: { w: string }) {
  return <span className="block h-2 rounded-full bg-white/12" style={{ width: w }} />;
}

/**
 * Hero visual: a phone showing a Telegram channel with a sponsored message
 * at the bottom, which is where Telegram Ads appear. Floating badges show
 * the oldest real account's figures, or general labels when there are none.
 */
export function TelegramPhone({ stats }: { stats?: PhoneStats }) {
  const badges = [
    { icon: Timer, label: "Account age", value: stats?.age ?? "Aged accounts", cls: "-left-4 top-[16%] sm:-left-16", tone: "text-yellow" },
    { icon: Gem, label: "Balance", value: stats?.balance ?? "Funded", cls: "-right-3 top-[42%] sm:-right-14", tone: "text-mint" },
    { icon: Wallet, label: "Total spent", value: stats?.spent ?? "Spend history", cls: "-left-3 -bottom-4 sm:-left-12", tone: "text-[#64b5ef]" },
  ];

  return (
    <div className="relative mx-auto w-[min(78vw,320px)]" role="img" aria-label="A Telegram channel with a sponsored message at the bottom, where Telegram Ads appear">
      {/* Phone */}
      <div className="relative overflow-hidden rounded-[42px] border-[3px] border-ink bg-ink p-2 shadow-[10px_10px_0_0_#000]">
        <div className="overflow-hidden rounded-[34px]" style={{ backgroundColor: TG.bg }}>
          {/* Status bar */}
          <div className={cn(MONO, "flex items-center justify-between px-6 pb-1 pt-3 text-[0.68rem] font-bold text-white")} style={{ backgroundColor: TG.panel }}>
            <span>9:41</span>
            <span className="h-4 w-16 rounded-full bg-black" aria-hidden="true" />
            <span className="tracking-[0.1em]">5G</span>
          </div>

          {/* Channel header */}
          <div className="flex items-center gap-3 px-3 py-2.5" style={{ backgroundColor: TG.panel }}>
            <ArrowLeft className="size-5 text-white/80" strokeWidth={2.25} aria-hidden="true" />
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ffb347,#ff6f61)] text-[0.8rem] font-extrabold text-white">
              TD
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.9rem] font-bold leading-tight text-white">Tech Daily</p>
              <p className="text-[0.72rem] leading-tight" style={{ color: TG.muted }}>
                channel
              </p>
            </div>
            <MoreVertical className="size-5 text-white/70" strokeWidth={2.25} aria-hidden="true" />
          </div>

          {/* Chat */}
          <div className="space-y-3 px-3 pb-3 pt-4" style={{ backgroundImage: TG_WALLPAPER }}>
            {[
              ["92%", "80%", "64%"],
              ["88%", "70%"],
            ].map((lines, i) => (
              <div key={i} className="max-w-[86%] rounded-[14px] rounded-bl-[4px] px-3 pb-2 pt-2.5" style={{ backgroundColor: TG.bubbleIn }}>
                <span className="block space-y-1.5">
                  {lines.map((w) => (
                    <Line key={w} w={w} />
                  ))}
                </span>
                <span className="mt-2 flex items-center justify-end gap-1 text-[0.62rem]" style={{ color: TG.muted }}>
                  <Eye className="size-3" strokeWidth={2.25} aria-hidden="true" />
                  12:0{i + 3}
                </span>
              </div>
            ))}

            {/* The sponsored message */}
            <div className="relative">
              <div
                className="rounded-[14px] rounded-bl-[4px] border-2 px-3 pb-2.5 pt-2"
                style={{ backgroundColor: TG.bubbleIn, borderColor: TG.brand }}
              >
                <p className="flex items-center justify-between text-[0.72rem] font-bold" style={{ color: TG.accent }}>
                  <span>Sponsored</span>
                  <span className="font-medium" style={{ color: TG.muted }}>
                    what&rsquo;s this?
                  </span>
                </p>
                <p className="mt-1 text-[0.8rem] font-bold leading-snug text-white">Your brand, right here</p>
                <p className="mt-0.5 text-[0.75rem] leading-snug text-white/75">
                  Reach this channel&rsquo;s readers with a Telegram Ad from a ready-to-run account.
                </p>
              </div>
              <div
                className="mt-1 rounded-[10px] py-1.5 text-center text-[0.72rem] font-extrabold uppercase tracking-[0.06em] text-white"
                style={{ backgroundColor: "rgba(43,82,120,0.75)" }}
              >
                Open
              </div>
            </div>
          </div>

          {/* Composer */}
          <div className="flex items-center gap-2 px-3 py-2.5" style={{ backgroundColor: TG.panel }}>
            <span className="flex-1 rounded-full bg-white/5 px-3 py-1.5 text-[0.72rem]" style={{ color: TG.muted }}>
              Broadcast
            </span>
            <span className="grid size-8 place-items-center rounded-full" style={{ backgroundColor: TG.brand }}>
              <Send className="size-4 -translate-x-px translate-y-px text-white" strokeWidth={2.5} aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>

      {/* Floating badges, like message bubbles */}
      {badges.map(({ icon: Icon, label, value, cls, tone }) => (
        <div
          key={label}
          className={cn("absolute z-10 rounded-[14px] border-2 border-ink px-3 py-2 shadow-[4px_4px_0_0_#000]", cls)}
          style={{ backgroundColor: TG.bubbleOut }}
        >
          <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white/70">
            <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            {label}
          </p>
          <p className={cn(MONO, "mt-0.5 flex items-center gap-1.5 text-[0.9rem] font-bold", tone)}>
            {value}
            <CheckCheck className="size-3.5 text-[#64b5ef]" strokeWidth={2.5} aria-hidden="true" />
          </p>
        </div>
      ))}
    </div>
  );
}
