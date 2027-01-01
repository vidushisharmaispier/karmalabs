"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink, Image as ImageIcon, Lock, Send, X } from "lucide-react";
import type { TgAdsRow } from "@/data/tgads-accounts";
import { ageText, formatMoney } from "@/lib/tgads-format";
import { CONTACT, TG_ADS_BOT } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const TG_BLUE = "#2AABEE";

export type { TgAdsRow };

const fmt = (v?: number) => (v === undefined ? "—" : new Intl.NumberFormat("en-US").format(v));

const READY_WORDS = ["ready", "available", "in stock", "instock", "free"];

/** True when the account can be rented now. */
function isReady(status: string): boolean {
  return READY_WORDS.includes(status.trim().toLowerCase());
}

/**
 * Opens the ads bot with this account picked: the bot receives "/start rent_TG-01".
 * Telegram allows letters, digits, _ and - in the value, up to 64 characters.
 */
function rentUrl(label: string): string {
  const code = label.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 59);
  return `https://t.me/${TG_ADS_BOT}${code ? `?start=rent_${code}` : ""}`;
}

/** Colour for a status, whatever wording the webhook uses. */
function statusStyle(status: string): string {
  const s = status.trim().toLowerCase();
  if (READY_WORDS.includes(s)) return "border-mint/60 bg-mint/15 text-mint";
  if (["active", "running", "live"].includes(s)) return "border-[#2AABEE]/60 bg-[#2AABEE]/15 text-[#6cc8f5]";
  if (["borrowed", "reserved", "pending", "paused", "on hold", "hold"].includes(s)) return "border-yellow/60 bg-yellow/15 text-yellow";
  if (["sold", "banned", "blocked", "disabled", "inactive"].includes(s)) return "border-coral/60 bg-coral/15 text-coral";
  return "border-white/25 bg-white/10 text-white/80";
}

type SortKey = "label" | "ageDays" | "totalSpent" | "balance" | "ads" | "views" | "cpm";

const COLUMNS: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "label", label: "Account" },
  { key: "ageDays", label: "Age" },
  { key: "totalSpent", label: "Total spent" },
  { key: "balance", label: "Balance" },
  { key: "ads", label: "Ads", align: "right" },
  { key: "views", label: "Views", align: "right" },
  { key: "cpm", label: "Avg CPM", align: "right" },
];

function sortValue(row: TgAdsRow, key: SortKey): number | string {
  if (key === "label") return row.label;
  if (key === "ads") return row.adsTotal ?? -1;
  return row[key] ?? -1;
}

/** One dot per full year of age (up to 10); a hollow dot for under a year. */
function AgePips({ days }: { days: number }) {
  const years = Math.min(10, Math.floor(days / 365));
  return (
    <span className="mt-1.5 flex gap-1" aria-hidden="true">
      {years === 0 ? (
        <span className="size-2 rounded-full border-2 border-yellow/70" />
      ) : (
        Array.from({ length: years }, (_, i) => <span key={i} className="size-2 rounded-full bg-yellow" />)
      )}
    </span>
  );
}

/** A thin bar showing this value against the biggest one in the list. */
function SpendBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.max(4, (value / max) * 100) : 0;
  return (
    <span className="mt-1.5 block h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-white/10" aria-hidden="true">
      <span className="block h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: TG_BLUE }} />
    </span>
  );
}

/** Battery-style meter: 8 cells, filled in proportion to the biggest balance. */
function BalanceMeter({ value, max }: { value: number; max: number }) {
  const filled = max > 0 ? Math.max(value > 0 ? 1 : 0, Math.round((value / max) * 8)) : 0;
  return (
    <span className="mt-1.5 flex items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className={cn("h-2.5 w-2 rounded-[2px]", i < filled ? "bg-mint" : "bg-white/10")} />
      ))}
      <span className="ml-0.5 h-1.5 w-[3px] rounded-r-[2px] bg-white/25" />
    </span>
  );
}

function LedgerFrame({ count, children }: { count: number; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[20px] border-2 border-white/15 bg-[#0c0d0e] shadow-[8px_8px_0_0_#2AABEE]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-white/10 bg-[#1a1d20] px-4 py-3 sm:px-5">
        <div className={cn(MONO, "flex min-w-0 items-center gap-3 text-[0.8rem] text-white/60")}>
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-red" />
            <span className="size-2.5 rounded-full bg-yellow" />
            <span className="size-2.5 rounded-full bg-mint" />
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Lock className="size-3.5 shrink-0 text-yellow" strokeWidth={2.5} aria-hidden="true" />
            <span className="truncate">karmalabs.cc/tgads — account-ledger</span>
          </span>
        </div>
        <p className={cn(MONO, "inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-[0.08em] text-[#6cc8f5]")}>
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#2AABEE] opacity-70 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-[#2AABEE]" />
          </span>
          {count > 0 ? `${count} account${count === 1 ? "" : "s"} live` : "Loading stock"}
        </p>
      </div>
      {children}
    </div>
  );
}

/**
 * The accounts as a sortable ledger on wide screens, and as cards on phones.
 */
export function TgAdsAccountsTable({ rows }: { rows: TgAdsRow[] }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "ageDays", dir: "desc" });
  const [shot, setShot] = useState<TgAdsRow | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const sorted = useMemo(() => {
    const list = [...rows];
    list.sort((a, b) => {
      const va = sortValue(a, sort.key);
      const vb = sortValue(b, sort.key);
      const cmp = typeof va === "string" ? va.localeCompare(String(vb)) : va - (vb as number);
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [rows, sort]);

  const maxSpent = Math.max(0, ...rows.map((r) => r.totalSpent ?? 0));
  const maxBalance = Math.max(0, ...rows.map((r) => r.balance ?? 0));

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "label" ? "asc" : "desc" }));

  const openShot = (row: TgAdsRow) => {
    setShot(row);
    requestAnimationFrame(() => dialogRef.current?.showModal());
  };

  /* ---------- No accounts yet: blacked-out rows and a note ---------- */
  if (rows.length === 0) {
    return (
      <LedgerFrame count={0}>
        <div className="relative">
          <div aria-hidden="true" className="divide-y-2 divide-white/[0.06] px-4 sm:px-5">
            {[0.9, 0.6, 0.75, 0.5].map((w, i) => (
              <div key={i} className="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-6 py-5 sm:grid-cols-[1.2fr_1fr_1.2fr_1.2fr_0.8fr]">
                <span className="h-3.5 rounded-[3px] bg-white/15" style={{ width: `${w * 100}%` }} />
                <span className="h-3.5 w-3/4 rounded-[3px] bg-yellow/25" />
                <span className="h-3.5 w-2/3 rounded-[3px] bg-[#2AABEE]/30" />
                <span className="hidden h-3.5 w-1/2 rounded-[3px] bg-mint/25 sm:block" />
                <span className="hidden h-5 w-16 rounded-full bg-white/10 sm:block" />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 grid place-items-center bg-[#0c0d0e]/70 p-6 backdrop-blur-[1.5px]">
            <div className="max-w-md rounded-[16px] border-2 border-ink bg-cream p-6 text-center text-ink shadow-[5px_5px_0_0_#000]">
              <p className="font-display text-[1.25rem] uppercase leading-tight tracking-[-0.01em]">Stock is being loaded</p>
              <p className="mt-2 text-[0.95rem] text-muted">
                We&rsquo;re adding today&rsquo;s accounts to the ledger. Message us for the current list.
              </p>
              <a
                href={`https://t.me/${CONTACT.telegram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-[10px] border-2 border-ink bg-[#2AABEE] px-4 py-2 font-extrabold text-white shadow-[3px_3px_0_0_#111315] hover:brightness-105"
              >
                <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Ask on Telegram
              </a>
            </div>
          </div>
        </div>
      </LedgerFrame>
    );
  }

  const viewClass = cn(MONO, "inline-flex items-center gap-1.5 rounded-[7px] border-2 border-white/20 px-2 py-1 text-[0.75rem] font-bold text-white hover:border-white hover:bg-white/10");

  const shotButton = (row: TgAdsRow) =>
    row.viewUrl ? (
      <a href={row.viewUrl} target="_blank" rel="noopener noreferrer" className={viewClass} aria-label={`View ${row.label} (opens in a new tab)`}>
        <ExternalLink className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        View
      </a>
    ) : row.screenshot ? (
      <button
        type="button"
        onClick={() => openShot(row)}
        className={viewClass}
        aria-label={`View screenshot of ${row.label}`}
      >
        <ImageIcon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        View
      </button>
    ) : null;

  const rentButton = (row: TgAdsRow, wide = false) =>
    isReady(row.status) ? (
      <a
        href={rentUrl(row.label)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Rent ${row.label} on Telegram`}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border-2 border-ink bg-[#2AABEE] font-extrabold text-white shadow-[3px_3px_0_0_#000] transition-[transform,box-shadow] hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_0_#000] active:translate-x-px active:translate-y-px active:shadow-none",
          wide ? "h-11 flex-1 px-4 text-[0.95rem]" : "px-3 py-1.5 text-[0.8rem]",
        )}
      >
        <Send className={wide ? "size-4" : "size-3.5"} strokeWidth={2.5} aria-hidden="true" />
        Rent
      </a>
    ) : null;

  const status = (row: TgAdsRow) => (
    <span className={cn(MONO, "inline-flex rounded-full border-2 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-[0.08em]", statusStyle(row.status))}>
      {row.status}
    </span>
  );

  return (
    <>
      {/* Wide screens: the ledger */}
      <div className="hidden md:block">
        <LedgerFrame count={rows.length}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <caption className="sr-only">Telegram Ads accounts. Select a column heading to sort.</caption>
              <thead>
                <tr className="border-b-2 border-white/10">
                  {COLUMNS.map((c) => {
                    const active = sort.key === c.key;
                    const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                        className={cn("px-5 py-3.5", c.align === "right" && "text-right")}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(c.key)}
                          className={cn(
                            MONO,
                            "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.12em]",
                            active ? "text-[#6cc8f5]" : "text-white/50 hover:text-white",
                          )}
                        >
                          {c.label}
                          <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" className={cn(MONO, "px-5 py-3.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-white/50")}>
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    <span className="sr-only">Rent and details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((row, i) => (
                  <tr key={`${row.label}-${i}`} className="border-b-2 border-white/[0.06] transition-colors last:border-b-0 hover:bg-[#2AABEE]/[0.06]">
                    <th scope="row" className="px-5 py-4 text-left align-top">
                      <span className="flex items-center gap-3">
                        <span aria-hidden="true" className="h-7 w-11 shrink-0 rounded-[6px] border-2 border-ink bg-[radial-gradient(120%_90%_at_10%_0%,#4cc3ff,#2AABEE_40%,#1a6fa3)]" />
                        <span>
                          <span className={cn(MONO, "block whitespace-nowrap text-[0.95rem] font-bold tracking-[0.08em] text-white")}>{row.label}</span>
                          {row.name && <span className="mt-0.5 block max-w-[15rem] truncate text-[0.8rem] font-medium text-white/70" title={row.name}>{row.name}</span>}
                          {row.niches?.length ? <span className="block text-[0.78rem] text-white/50">{row.niches.join(", ")}</span> : null}
                        </span>
                      </span>
                    </th>
                    <td className="px-5 py-4 align-top">
                      <span className={cn(MONO, "whitespace-nowrap text-[0.9rem] font-bold text-yellow")}>{ageText(row)}</span>
                      {row.ageDays !== undefined && <AgePips days={row.ageDays} />}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className={cn(MONO, "whitespace-nowrap text-[0.9rem] text-white")}>{formatMoney(row.totalSpent, row.currency)}</span>
                      {row.totalSpent !== undefined && <SpendBar value={row.totalSpent} max={maxSpent} />}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className={cn(MONO, "whitespace-nowrap text-[0.9rem] font-bold text-mint")}>{formatMoney(row.balance, row.currency)}</span>
                      {row.balance !== undefined && <BalanceMeter value={row.balance} max={maxBalance} />}
                    </td>
                    <td className={cn(MONO, "whitespace-nowrap px-5 py-4 text-right align-top text-[0.9rem] text-white/85")}>
                      {row.adsTotal === undefined ? "—" : (
                        <>
                          <span className="text-white">{fmt(row.adsActive)}</span>
                          <span className="text-white/40"> / {fmt(row.adsTotal)}</span>
                        </>
                      )}
                    </td>
                    <td className={cn(MONO, "whitespace-nowrap px-5 py-4 text-right align-top text-[0.9rem] text-white/85")}>{fmt(row.views)}</td>
                    <td className={cn(MONO, "whitespace-nowrap px-5 py-4 text-right align-top text-[0.9rem] text-white/85")}>{formatMoney(row.cpm, row.currency)}</td>
                    <td className="px-5 py-4 align-top">{status(row)}</td>
                    <td className="px-5 py-4 align-top">
                      <span className="flex items-center justify-end gap-2">
                        {rentButton(row)}
                        {shotButton(row)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LedgerFrame>
      </div>

      {/* Phones: each account as a card */}
      <ul className="grid gap-5 md:hidden">
        {sorted.map((row, i) => (
          <li key={`${row.label}-${i}`} className="overflow-hidden rounded-[18px] border-2 border-ink bg-ink-2 shadow-[5px_5px_0_0_#2AABEE]">
            <div className="flex items-start justify-between gap-3 bg-[radial-gradient(120%_120%_at_0%_0%,#4cc3ff,#2AABEE_40%,#1a6fa3)] px-5 py-4">
              <div>
                <p className={cn(MONO, "text-[1.05rem] font-bold tracking-[0.1em] text-white")}>{row.label}</p>
                {row.niches?.length ? <p className="mt-0.5 text-[0.8rem] text-white/80">{row.niches.join(", ")}</p> : null}
              </div>
              <span className="rounded-full bg-ink/40 p-0.5">{status(row)}</span>
            </div>
            <dl className={cn(MONO, "grid grid-cols-2 gap-x-4 gap-y-4 px-5 py-4 text-[0.88rem]")}>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Age</dt>
                <dd className="mt-0.5 font-bold text-yellow">{ageText(row)}</dd>
                {row.ageDays !== undefined && <AgePips days={row.ageDays} />}
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Balance</dt>
                <dd className="mt-0.5 font-bold text-mint">{formatMoney(row.balance, row.currency)}</dd>
                {row.balance !== undefined && <BalanceMeter value={row.balance} max={maxBalance} />}
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Total spent</dt>
                <dd className="mt-0.5 text-white">{formatMoney(row.totalSpent, row.currency)}</dd>
                {row.totalSpent !== undefined && <SpendBar value={row.totalSpent} max={maxSpent} />}
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Ads</dt>
                <dd className="mt-0.5 text-white">{row.adsTotal === undefined ? "—" : `${fmt(row.adsActive)} / ${fmt(row.adsTotal)}`}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Views</dt>
                <dd className="mt-0.5 text-white">{fmt(row.views)}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.12em] text-white/45">Avg CPM</dt>
                <dd className="mt-0.5 text-white">{formatMoney(row.cpm, row.currency)}</dd>
              </div>
            </dl>
            {(isReady(row.status) || row.viewUrl || row.screenshot) && (
              <div className="flex items-center gap-3 px-5 pb-4">
                {rentButton(row, true)}
                {shotButton(row)}
              </div>
            )}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setShot(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        aria-label={shot ? `Screenshot of ${shot.label}` : "Screenshot"}
        className="m-auto max-h-[92vh] w-[min(94vw,1100px)] overflow-auto rounded-[16px] border-2 border-white/25 bg-ink p-3 backdrop:bg-black/80"
      >
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <p className={cn(MONO, "font-bold tracking-[0.08em] text-white")}>{shot?.label}</p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="grid size-9 place-items-center rounded-full border-2 border-white/30 text-white hover:border-white"
            aria-label="Close"
          >
            <X className="size-4" strokeWidth={2.75} aria-hidden="true" />
          </button>
        </div>
        {shot?.screenshot && (
          <Image
            src={shot.screenshot.src}
            width={shot.screenshot.width}
            height={shot.screenshot.height}
            alt={`Telegram Ads dashboard of ${shot.label}`}
            className="h-auto w-full rounded-[10px]"
          />
        )}
      </dialog>
    </>
  );
}
