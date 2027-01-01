"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, CircleAlert, ExternalLink, LoaderCircle, LogOut, Mail, RefreshCw, Search, Send } from "lucide-react";
import { TS_STATUSES, tsNicheLabel, tsService } from "@/data/telegram-services";
import { buttonClasses } from "@/components/ui/button";
import type { TelegramOrder } from "@/lib/server/telegram-orders";
import { cn } from "@/lib/utils";

const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-yellow text-ink",
  in_review: "bg-blue-soft text-ink",
  in_progress: "bg-[#2AABEE] text-white",
  completed: "bg-mint text-ink",
  cancelled: "bg-coral text-ink",
};

// A fixed timezone, so the server and the browser show the same time.
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

const DETAIL_LABELS: Record<string, string> = {
  channelLink: "Channel",
  channelTopic: "Channel posts",
  promotes: "Ads promote",
  botName: "Bot name wanted",
  message: "Note from customer",
};

function channelHref(v: string): string | null {
  if (/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\//i.test(v)) return v.startsWith("http") ? v : `https://${v}`;
  if (/^@?[A-Za-z0-9_]{5,32}$/.test(v)) return `https://t.me/${v.replace(/^@/, "")}`;
  return null;
}

function OrderCard({ order }: { order: TelegramOrder }) {
  const router = useRouter();
  const [status, setStatus] = useState<string>(order.status);
  const [notes, setNotes] = useState(order.teamNotes);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const dirty = status !== order.status || notes !== order.teamNotes;

  async function save() {
    setState("saving");
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(status !== order.status ? { status } : {}),
          ...(notes !== order.teamNotes ? { teamNotes: notes } : {}),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        setError(data?.error?.message || "Couldn't save. Try again.");
        setState("error");
        if (res.status === 401) router.refresh();
        return;
      }
      setState("saved");
      router.refresh();
      window.setTimeout(() => setState("idle"), 1800);
    } catch {
      setError("We couldn't reach the server. Try again.");
      setState("error");
    }
  }

  const tg = order.telegram?.replace(/^@/, "");

  return (
    <li className="rounded-[18px] border-2 border-ink bg-cream p-5 shadow-nb sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={cn(MONO, "text-[1.05rem] font-bold tracking-[0.02em]")}>{order.id}</p>
          <p className="mt-1 text-[0.82rem] text-muted">Placed {dateFmt.format(new Date(order.createdAt))} IST</p>
        </div>
        <span className={cn("rounded-full border-2 border-ink px-3 py-1 text-[0.8rem] font-extrabold", STATUS_STYLE[order.status])}>
          {TS_STATUSES.find((s) => s.id === order.status)?.label}
        </span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <dl className="grid content-start gap-2.5 text-[0.92rem]">
          {[
            ["Service", tsService(order.service)?.name ?? order.service],
            ["Niche", tsNicheLabel(order.niche, order.nicheOther)],
            ["Customer", order.customerName],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
              <dt className={cn(MONO, "pt-0.5 text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[7.5rem_1fr] gap-3">
            <dt className={cn(MONO, "pt-0.5 text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>Contact</dt>
            <dd className="flex flex-wrap gap-x-4 gap-y-1 font-bold">
              {tg && (
                <a href={`https://t.me/${tg}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue underline underline-offset-2">
                  <Send className="size-3.5" strokeWidth={2.5} aria-hidden="true" />@{tg}
                </a>
              )}
              {order.email && (
                <a href={`mailto:${order.email}`} className="inline-flex items-center gap-1 text-blue underline underline-offset-2">
                  <Mail className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  {order.email}
                </a>
              )}
            </dd>
          </div>
          {Object.entries(order.details).map(([k, v]) => {
            const href = k === "channelLink" ? channelHref(v) : null;
            return (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
                <dt className={cn(MONO, "pt-0.5 text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>{DETAIL_LABELS[k] ?? k}</dt>
                <dd className="whitespace-pre-wrap break-words font-semibold">
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue underline underline-offset-2">
                      {v}
                      <ExternalLink className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </a>
                  ) : (
                    v
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        <div className="rounded-[14px] border-2 border-ink/15 bg-paper p-4">
          <label className="block text-sm font-bold" htmlFor={`${order.id}-status`}>
            Status
          </label>
          <select
            id={`${order.id}-status`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[10px] border-2 border-ink bg-cream px-3 text-[0.92rem] font-bold"
          >
            {TS_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <label className="mt-4 block text-sm font-bold" htmlFor={`${order.id}-notes`}>
            Team notes <span className="font-medium text-muted">(only the team sees these)</span>
          </label>
          <textarea
            id={`${order.id}-notes`}
            rows={3}
            maxLength={4000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Price quoted, who's handling it…"
            className="mt-1.5 w-full resize-y rounded-[10px] border-2 border-ink bg-cream px-3 py-2 text-[0.9rem]"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={!dirty || state === "saving"} className={buttonClasses({ size: "sm" })}>
              {state === "saving" ? <LoaderCircle className="size-4 animate-spin" strokeWidth={2.5} aria-hidden="true" /> : null}
              Save changes
            </button>
            {state === "saved" && (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-[#1f7a4a]" role="status">
                <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                Saved
              </span>
            )}
            <Link href={`/telegram-services/order/${order.id}`} target="_blank" className="text-sm font-bold underline underline-offset-2">
              Customer&rsquo;s view
            </Link>
          </div>
          {state === "error" && (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#B91C1C]" role="alert">
              <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              {error}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function OrdersAdmin({
  orders,
  counts,
  status,
  q,
}: {
  orders: TelegramOrder[];
  counts: Record<string, number>;
  status: string;
  q: string;
}) {
  const router = useRouter();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = [{ id: "", label: "All", n: total }, ...TS_STATUSES.map((s) => ({ id: s.id, label: s.label, n: counts[s.id] ?? 0 }))];
  const href = (s: string, query = q) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (query) p.set("q", query);
    const qs = p.toString();
    return `/admin/orders${qs ? `?${qs}` : ""}`;
  };

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-eyebrow text-red">Team only</p>
          <h1 className="mt-2 text-h2">Telegram Services orders</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => router.refresh()} className={buttonClasses({ variant: "secondary", size: "sm" })}>
            <RefreshCw className="size-4" strokeWidth={2.5} aria-hidden="true" />
            Refresh
          </button>
          <button type="button" onClick={signOut} className={buttonClasses({ variant: "secondary", size: "sm" })}>
            <LogOut className="size-4" strokeWidth={2.5} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <nav aria-label="Filter by status" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.id || "all"}
            href={href(t.id)}
            aria-current={status === t.id ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-extrabold",
              status === t.id ? "border-ink bg-ink text-white" : "border-ink/25 bg-cream hover:border-ink",
            )}
          >
            {t.label}
            <span className={cn(MONO, "text-[0.78rem]", status === t.id ? "text-white/70" : "text-muted")}>{t.n}</span>
          </Link>
        ))}
      </nav>

      <form action="/admin/orders" className="mt-5 flex max-w-xl gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="admin-q" className="sr-only">
          Search orders
        </label>
        <input
          id="admin-q"
          name="q"
          defaultValue={q}
          placeholder="Search by order ID, name, Telegram, email or details"
          className="h-11 w-full rounded-[10px] border-2 border-ink bg-cream px-3 text-[0.92rem]"
        />
        <button type="submit" className={buttonClasses({ variant: "dark", size: "sm", className: "h-11" })}>
          <Search className="size-4" strokeWidth={2.5} aria-hidden="true" />
          Search
        </button>
      </form>
      {q && (
        <p className="mt-3 text-sm text-muted">
          Showing results for <span className="font-bold text-ink">&ldquo;{q}&rdquo;</span>.{" "}
          <Link href={href(status, "")} className="font-bold text-ink underline underline-offset-2">
            Clear search
          </Link>
        </p>
      )}

      {orders.length === 0 ? (
        <div className="mt-10 rounded-[18px] border-2 border-dashed border-ink/30 p-10 text-center">
          <p className="font-bold">{q || status ? "No orders match." : "No orders yet."}</p>
          <p className="mt-1 text-sm text-muted">New orders from /telegram-services show up here and in the Telegram bot.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {orders.map((o) => (
            <OrderCard key={`${o.id}-${o.updatedAt}`} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}
