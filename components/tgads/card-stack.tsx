import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

export interface CardFace {
  label: string;
  age: string;
  balance: string;
  status: string;
}

/**
 * Hero visual: Telegram Ads accounts drawn as a stack of payment cards.
 * The front card shows the oldest real account when there is one; until
 * then it shows no figures. Hovering fans the stack out.
 */
export function CardStack({ front }: { front?: CardFace }) {
  return (
    <div className="group relative mx-auto aspect-[1.586] w-full max-w-[460px] [perspective:1400px]" aria-hidden={!front}>
      {/* Back cards */}
      <div
        className={cn(
          "absolute inset-0 rounded-[22px] border-2 border-ink bg-[linear-gradient(135deg,var(--color-yellow),#e0a92a)] shadow-[6px_6px_0_0_#000]",
          "translate-x-[-6%] translate-y-[-9%] -rotate-[9deg] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
          "group-hover:translate-x-[-16%] group-hover:translate-y-[-14%] group-hover:-rotate-[15deg] motion-reduce:transition-none",
        )}
      >
        <p className={cn(MONO, "absolute right-5 top-4 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink/70")}>Aged</p>
      </div>
      <div
        className={cn(
          "absolute inset-0 rounded-[22px] border-2 border-ink bg-[linear-gradient(135deg,var(--color-mint),#3fae78)] shadow-[6px_6px_0_0_#000]",
          "translate-x-[5%] translate-y-[-4%] rotate-[5deg] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
          "group-hover:translate-x-[14%] group-hover:translate-y-[-8%] group-hover:rotate-[10deg] motion-reduce:transition-none",
        )}
      >
        <p className={cn(MONO, "absolute right-5 top-4 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink/70")}>Funded</p>
      </div>

      {/* Front card */}
      <div
        className={cn(
          "absolute inset-0 overflow-hidden rounded-[22px] border-2 border-ink p-[6%] text-white shadow-[10px_10px_0_0_#000]",
          "bg-[radial-gradient(120%_90%_at_10%_0%,#4cc3ff_0%,#2AABEE_35%,#1a6fa3_70%,#0e3d5e_100%)]",
          "transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-[3%] group-hover:rotate-[-1deg] motion-reduce:transition-none",
        )}
      >
        <Send
          className="pointer-events-none absolute -bottom-[18%] -right-[10%] size-[62%] -rotate-12 text-white/10"
          strokeWidth={1.25}
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="font-display text-[clamp(0.95rem,0.8rem+0.5vw,1.2rem)] uppercase leading-none tracking-[-0.01em]">Karma Labs</p>
            <p className={cn(MONO, "mt-1.5 text-[0.62rem] uppercase tracking-[0.2em] text-white/70")}>Telegram Ads account</p>
          </div>
          <span className="grid size-10 place-items-center rounded-full border-2 border-ink bg-white text-[#2AABEE]">
            <Send className="size-5 -translate-x-px translate-y-px" strokeWidth={2.5} aria-hidden="true" />
          </span>
        </div>

        {/* Chip */}
        <div className="relative mt-[7%] h-[18%] w-[15%] rounded-[8px] border-2 border-ink/60 bg-[linear-gradient(135deg,#ffe58a,#d6a92c)]">
          <span className="absolute inset-x-0 top-1/2 h-px bg-ink/40" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-ink/40" />
          <span className="absolute inset-[28%] rounded-[3px] border border-ink/40" />
        </div>

        <p className={cn(MONO, "relative mt-[5%] text-[clamp(1.3rem,1rem+1.4vw,2rem)] font-bold tracking-[0.14em]")}>
          {front ? front.label : "TGA-••••"}
        </p>

        <dl className={cn(MONO, "relative mt-[4%] grid grid-cols-3 gap-3 text-[clamp(0.7rem,0.62rem+0.3vw,0.85rem)]")}>
          {[
            ["Age", front?.age ?? "Aged"],
            ["Balance", front?.balance ?? "Funded"],
            ["Status", front?.status ?? "Ready"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-white/65">{k}</dt>
              <dd className="mt-0.5 truncate font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
