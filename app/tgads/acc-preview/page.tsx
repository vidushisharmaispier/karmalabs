import type { Metadata } from "next";
import { ArrowDown, BadgeCheck, Coins, Gift, Mail, Send } from "lucide-react";
import type { TgAdsRow } from "@/data/tgads-accounts";
import { getService } from "@/data/services";
import { CONTACT } from "@/lib/constants";
import { gmailComposeUrl } from "@/lib/email-links";
import { ageText, formatMoney } from "@/lib/tgads-format";
import { loadTgAdsAccounts } from "@/lib/server/tgads-accounts";
import { Container } from "@/components/ui/container";
import { TgAdsAccountsTable } from "@/components/tgads/accounts-table";
import { CardStack } from "@/components/tgads/card-stack";
import { cn } from "@/lib/utils";

/* Not linked from the menu yet, and kept out of search results. */
export const metadata: Metadata = {
  title: "Telegram Ads account preview",
  description: "Karma Labs' Telegram Ads accounts in stock: account age, total spend, available balance and ad stats.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

// Accounts come from the n8n webhook; the page refreshes them every 5 minutes.
export const revalidate = 300;

const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const TG_BUTTON =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-ink bg-[#2AABEE] px-6 text-base font-extrabold text-white shadow-[4px_4px_0_0_#000] transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const GHOST_BUTTON =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-white/30 px-6 text-base font-extrabold text-white transition-colors hover:border-white hover:bg-white/10";

const TAPE = ["Aged accounts", "Real spend history", "Funded balance", "Direct admin access", "Pay in GRAM or USDT"];

/** Sum of a money field, or "Mixed" when accounts use different currencies. */
function total(rows: TgAdsRow[], pick: (r: TgAdsRow) => number | undefined): string {
  const counted = rows.filter((r) => pick(r) !== undefined);
  if (counted.length === 0) return "—";
  const currencies = new Set(counted.map((r) => r.currency.trim().toUpperCase()));
  if (currencies.size > 1) return "Mixed";
  return formatMoney(
    counted.reduce((sum, r) => sum + (pick(r) ?? 0), 0),
    counted[0].currency,
  );
}

export default async function TgAdsAccountPreviewPage() {
  const { rows } = await loadTgAdsAccounts();
  const oldest = [...rows].filter((r) => r.ageDays !== undefined).sort((a, b) => (b.ageDays ?? 0) - (a.ageDays ?? 0))[0];
console.log("===========rows",rows)
  const readout = [
    { label: "Accounts in stock", value: rows.length ? String(rows.length) : "—", color: "#2AABEE" },
    { label: "Oldest account", value: oldest ? ageText(oldest) : "—", color: "var(--color-yellow)" },
    { label: "Total spent", value: total(rows, (r) => r.totalSpent), color: "var(--color-coral)" },
    { label: "Balance ready to use", value: total(rows, (r) => r.balance), color: "var(--color-mint)" },
  ];

  const plan = getService("tg-ads")?.pricing?.plans.find((p) => p.id === "account");
  const price = plan?.price ?? 45;
  const telegramUrl = `https://t.me/${CONTACT.telegram}`;
  const emailHref = gmailComposeUrl(
    CONTACT.email,
    "Telegram Ads account order",
    "Hi Karma Labs,\n\nI'd like a Telegram Ads account.\nNiche: \nMonthly budget: \n\nThanks",
  );

  return (
    <div className="relative isolate overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] -z-10 size-[720px] rounded-full bg-[radial-gradient(circle,rgba(42,171,238,0.22),transparent_65%)]"
      />

      {/* Hero */}
      <section className="pb-20 pt-32 sm:pt-36 lg:pb-24 lg:pt-40">
        <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
            <p className={cn(MONO, "text-[0.8rem] uppercase tracking-[0.08em] text-white/60")}>
              <span aria-hidden="true">✦ </span>Telegram Ads / Account preview<span aria-hidden="true"> ✦</span>
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.3rem,1.3rem+3.6vw,4.4rem)] uppercase leading-[0.95] tracking-[-0.035em]">
              Telegram Ads accounts
              <span className="block text-[#6cc8f5]">aged, funded, ready to run</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-white/75">
              Every account in our ledger shows its age, what it has spent and the balance left to use. Pick one and get direct admin
              access on the Telegram Ads portal.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={TG_BUTTON}>
                <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Order an account, ${price}
              </a>
              <a href="#ledger" className={GHOST_BUTTON}>
                See the ledger
                <ArrowDown className="size-4" strokeWidth={2.75} aria-hidden="true" />
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
              {[
                { icon: BadgeCheck, label: "Direct admin access" },
                { icon: Coins, label: "Pay in GRAM or USDT" },
                { icon: Gift, label: "20 GRAM welcome bonus" },
              ].map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className={cn(MONO, "inline-flex items-center gap-2 rounded-[8px] border-2 border-white/15 bg-ink-2 px-3 py-1.5 text-[0.8rem] font-bold")}
                >
                  <Icon className="size-4 text-[#6cc8f5]" strokeWidth={2.25} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 px-6 sm:px-10">
            <CardStack
              front={
                oldest
                  ? {
                      label: oldest.label,
                      age: ageText(oldest),
                      balance: formatMoney(oldest.balance, oldest.currency),
                      status: oldest.status,
                    }
                  : undefined
              }
            />
            {oldest && (
              <p className={cn(MONO, "mt-8 text-center text-[0.72rem] uppercase tracking-[0.14em] text-white/40")}>Our oldest account in stock</p>
            )}
          </div>
        </Container>
      </section>

      {/* Tape */}
      <div aria-hidden="true" className="relative -mx-4 -rotate-[1.2deg] border-y-2 border-ink bg-[#2AABEE] py-3 shadow-[0_6px_0_0_#000]">
        <p className={cn(MONO, "flex gap-6 overflow-hidden whitespace-nowrap text-[0.95rem] font-bold uppercase tracking-[0.1em] text-white")}>
          {[0, 1, 2].flatMap((n) =>
            TAPE.map((t) => (
              <span key={`${n}-${t}`} className="inline-flex shrink-0 items-center gap-6">
                {t}
                <span className="text-ink">✦</span>
              </span>
            )),
          )}
        </p>
      </div>

      {/* Readout + ledger */}
      <section id="ledger" className="scroll-mt-[-2rem] py-20 lg:py-24">
        <Container>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {readout.map((r) => (
              <div key={r.label} className="rounded-[16px] border-2 border-white/12 bg-ink-2 px-5 py-4" style={{ borderTopColor: r.color, borderTopWidth: 4 }}>
                <dt className={cn(MONO, "text-[0.68rem] uppercase tracking-[0.14em] text-white/50")}>{r.label}</dt>
                <dd className="mt-2 font-display text-[clamp(1.35rem,1.1rem+0.8vw,1.9rem)] leading-none tracking-[-0.03em]" style={{ color: r.color }}>
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={cn(MONO, "text-[0.8rem] uppercase tracking-[0.08em] text-white/60")}>
                <span aria-hidden="true">✦ </span>Accounts in stock<span aria-hidden="true"> ✦</span>
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,1.4rem+2vw,3.2rem)] uppercase leading-none tracking-[-0.03em]">
                The <span className="text-[#6cc8f5]">ledger</span>
              </h2>
            </div>
            <p className="max-w-sm text-[0.95rem] text-white/60">
              Live figures from each account&rsquo;s Telegram Ads dashboard, refreshed every 5 minutes. Select a column to sort.
            </p>
          </div>

          <div className="mt-8">
            <TgAdsAccountsTable rows={rows} />
          </div>

          {/* How to read the ledger */}
          <ul className={cn(MONO, "mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[0.78rem] text-white/55")}>
            <li className="inline-flex items-center gap-2">
              <span className="flex gap-1" aria-hidden="true">
                <span className="size-2 rounded-full bg-yellow" />
                <span className="size-2 rounded-full bg-yellow" />
              </span>
              One dot per year of age
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-[#2AABEE]" />
              Spend compared with our biggest spender
            </li>
            <li className="inline-flex items-center gap-2">
              <span className="flex gap-[3px]" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("h-2.5 w-2 rounded-[2px]", i < 3 ? "bg-mint" : "bg-white/10")} />
                ))}
              </span>
              Balance compared with our fullest account
            </li>
          </ul>
        </Container>
      </section>

      {/* Order */}
      <section className="pb-24 lg:pb-32">
        <Container>
          <div className="relative overflow-hidden rounded-[24px] border-2 border-ink bg-[radial-gradient(120%_120%_at_0%_0%,#4cc3ff,#2AABEE_40%,#1a6fa3_80%)] p-7 shadow-[8px_8px_0_0_#000] sm:p-10 lg:p-12">
            <Send aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-10 size-72 -rotate-12 text-white/10" strokeWidth={1.25} />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className={cn(MONO, "text-[0.75rem] font-bold uppercase tracking-[0.14em] text-white/80")}>Ready-to-use ads account</p>
                <h2 className="mt-3 max-w-xl font-display text-[clamp(1.9rem,1.4rem+1.6vw,3rem)] uppercase leading-[0.98] tracking-[-0.03em] text-white">
                  Your next campaign starts at <span className="text-yellow">${price}</span>
                </h2>
                <p className="mt-4 max-w-lg text-white/85">Tell us your niche and budget, and we&rsquo;ll match you with an account from the ledger.</p>
                <p className={cn(MONO, "mt-4 inline-flex items-center gap-2 rounded-[8px] border-2 border-ink bg-yellow px-3 py-1.5 text-[0.8rem] font-bold text-ink shadow-[3px_3px_0_0_#000]")}>
                  <Gift className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  +20 GRAM welcome bonus
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-ink bg-ink px-7 text-base font-extrabold text-white shadow-[4px_4px_0_0_#000] hover:bg-ink-2"
                >
                  <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  Order on Telegram
                </a>
                <a
                  href={emailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2.5 rounded-[12px] border-2 border-ink bg-cream px-7 text-base font-extrabold text-ink shadow-[4px_4px_0_0_#000] hover:bg-yellow"
                >
                  <Mail className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  Email us
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
