/* Shared classes for the Telegram Services pages. They follow the Telegram
   Ads account preview page (/tgads/acc-preview): ink background, Telegram
   blue, monospace labels. */

export const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

export const TG_BLUE = "#2AABEE";

export const TG_BUTTON =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-ink bg-[#2AABEE] px-6 text-base font-extrabold text-white shadow-[4px_4px_0_0_#000] transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:opacity-60";

export const GHOST_BUTTON =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-white/30 px-6 text-base font-extrabold text-white transition-colors hover:border-white hover:bg-white/10";

export const INPUT =
  "w-full rounded-[10px] border-2 border-ink bg-cream px-4 text-[0.9375rem] font-medium text-ink placeholder:font-normal placeholder:text-subtle transition-[box-shadow,border-color] duration-150 focus:outline-none focus:shadow-[3px_3px_0_0_#2AABEE]";

export const INPUT_ERROR = "border-[#C2262E] bg-[#FFF5F5] focus:shadow-[3px_3px_0_0_#C2262E]";
