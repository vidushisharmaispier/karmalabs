"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bitcoin,
  Bot,
  Brain,
  ChartCandlestick,
  Check,
  CircleAlert,
  CirclePlus,
  Coins,
  Copy,
  Dices,
  FlaskConical,
  Gamepad2,
  HeartPulse,
  Joystick,
  Landmark,
  LoaderCircle,
  Medal,
  Pill,
  Scale,
  Send,
  Spade,
  Ticket,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { OTHER_TS_NICHE, TS_NICHE_GROUPS, TS_NICHES, TS_SERVICES, tsNicheLabel, tsService, tsStatus } from "@/data/telegram-services";
import { CONTACT } from "@/lib/constants";
import { normalizeTelegram } from "@/lib/contact";
import {
  EMPTY_ORDER,
  LIMITS,
  cleanOrderInput,
  validateOrder,
  type PlacedOrder,
  type TelegramOrderErrors,
  type TelegramOrderInput,
} from "@/lib/telegram-orders";
import { cn } from "@/lib/utils";
import { INPUT, INPUT_ERROR, MONO, TG_BUTTON } from "./styles";

const NICHE_ICONS: Record<string, LucideIcon> = {
  casino: Dices,
  betting: Trophy,
  poker: Spade,
  sweepstakes: Coins,
  "esports-betting": Joystick,
  "fantasy-sports": Medal,
  lottery: Ticket,
  peptides: FlaskConical,
  "glp1-weight-loss": Scale,
  nootropics: Brain,
  supplements: Pill,
  longevity: HeartPulse,
  crypto: Bitcoin,
  finance: Landmark,
  forex: ChartCandlestick,
  gaming: Gamepad2,
  other: CirclePlus,
};

const SERVICE_ICONS: Record<string, LucideIcon> = {
  "ads-approval-bot": Bot,
  "channel-approval": BadgeCheck,
};

const TELEGRAM_URL = `https://t.me/${CONTACT.telegram}`;

type Field = keyof TelegramOrderInput;

/** One numbered step of the order form. */
function Step({ n, title, done, children, id }: { n: number; title: string; done: boolean; children: ReactNode; id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 rounded-[20px] border-2 border-white/12 bg-ink-2 p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            MONO,
            "grid size-9 shrink-0 place-items-center rounded-full border-2 text-[0.9rem] font-bold transition-colors",
            done ? "border-ink bg-mint text-ink" : "border-white/30 text-white",
          )}
        >
          {done ? <Check className="size-4" strokeWidth={3.5} /> : n}
        </span>
        <h3 id={`${id}-title`} className="font-display text-[1.2rem] uppercase leading-none tracking-[-0.02em] text-white sm:text-[1.35rem]">
          <span className="sr-only">Step {n}: </span>
          {title}
        </h3>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#ff9aa5]">
      <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      {children}
    </p>
  );
}

export function OrderBuilder() {
  const uid = useId();
  const search = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<TelegramOrderInput>(EMPTY_ORDER);
  const [errors, setErrors] = useState<TelegramOrderErrors>({});
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  // "Order this" buttons link here with ?service=…; ?niche=… works too.
  const wantedService = search.get("service") ?? "";
  const wantedNiche = search.get("niche") ?? "";
  useEffect(() => {
    const service = TS_SERVICES.some((s) => s.id === wantedService);
    const niche = TS_NICHES.some((n) => n.id === wantedNiche);
    if (service) setValues((v) => ({ ...v, service: wantedService }));
    if (niche) setValues((v) => ({ ...v, niche: wantedNiche }));
    if ((service || niche) && window.location.hash === "#order") {
      window.requestAnimationFrame(() => document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [wantedService, wantedNiche]);

  const fid = (f: Field) => `${uid}-${f}`;
  const eid = (f: Field) => `${uid}-${f}-error`;

  function set(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field] || (field === "email" && errors.telegram)) {
      setErrors((e) => {
        const next = { ...e };
        delete next[field];
        if (field === "email" || field === "telegram") {
          delete next.telegram;
          delete next.email;
        }
        return next;
      });
    }
    setFailure("");
  }

  const service = tsService(values.service);
  const nicheDone = values.niche !== "" && (values.niche !== OTHER_TS_NICHE || values.nicheOther.trim().length >= 2);
  const contact = values.telegram.trim() ? normalizeTelegram(values.telegram) : values.email.trim();
  const ready = Object.keys(validateOrder(cleanOrderInput(values))).length === 0;

  function focusFirstError(errs: TelegramOrderErrors) {
    const first = (Object.keys(errs) as Field[])[0];
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = cleanOrderInput(values);
    const errs = validateOrder(input);
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    setSending(true);
    setFailure("");
    try {
      const res = await fetch("/api/telegram-services/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website: honeypot }),
      });
      const data = (await res.json().catch(() => null)) as
        { ok: true; order: PlacedOrder } | { ok: false; error?: { message?: string; field?: Field } } | null;
      if (res.ok && data && data.ok) {
        setPlaced(data.order);
        window.requestAnimationFrame(() => document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" }));
        return;
      }
      const err = data && !data.ok ? data.error : undefined;
      if (err?.field && err.field in EMPTY_ORDER) {
        const fieldErrs = { [err.field]: err.message || "Check this field." } as TelegramOrderErrors;
        setErrors(fieldErrs);
        focusFirstError(fieldErrs);
      } else {
        setFailure(err?.message || "Your order wasn't sent. Please try again.");
      }
    } catch {
      setFailure("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function startOver() {
    setPlaced(null);
    setValues(EMPTY_ORDER);
    setErrors({});
    setCopied(false);
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copyId() {
    if (!placed) return;
    try {
      await navigator.clipboard.writeText(placed.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the ID is still on screen */
    }
  }

  const input = (field: Field, props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; optional?: boolean; hint?: string }) => {
    const { label, optional, hint, ...rest } = props;
    return (
      <div>
        <label htmlFor={fid(field)} className="text-sm font-bold text-white">
          {label} {optional && <span className="font-medium text-white/55">(optional)</span>}
        </label>
        <input
          id={fid(field)}
          data-field={field}
          value={values[field]}
          onChange={(e) => set(field, e.target.value)}
          aria-invalid={errors[field] ? true : undefined}
          aria-describedby={errors[field] ? eid(field) : hint ? `${fid(field)}-hint` : undefined}
          className={cn(INPUT, "mt-2 h-12", errors[field] && INPUT_ERROR)}
          {...rest}
        />
        {hint && !errors[field] && (
          <p id={`${fid(field)}-hint`} className="mt-1.5 text-[0.8rem] text-white/55">
            {hint}
          </p>
        )}
        <ErrorText id={eid(field)}>{errors[field]}</ErrorText>
      </div>
    );
  };

  /* ----------------------------------------------------------------- */
  /* The ticket: a live summary that becomes the receipt once placed.  */
  /* ----------------------------------------------------------------- */
  const statusLabel = placed ? tsStatus(placed.status).label : ready ? "Ready to send" : "Waiting for your picks";
  const rows: [string, ReactNode][] = [
    ["Niche", values.niche ? tsNicheLabel(values.niche, values.nicheOther) : placed ? tsNicheLabel(placed.niche, placed.nicheOther) : null],
    ["Service", service?.name ?? (placed ? tsService(placed.service)?.name : null)],
    ["Contact", contact || null],
    [
      "Status",
      <span key="status" className={cn("inline-flex items-center gap-2", placed || ready ? "text-[#1f7a4a]" : "text-muted")}>
        <span className="relative flex size-2" aria-hidden="true">
          {(placed || ready) && <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-80 motion-reduce:hidden" />}
          <span className={cn("relative inline-flex size-2 rounded-full", placed || ready ? "bg-[#1f7a4a]" : "bg-subtle")} />
        </span>
        {statusLabel}
      </span>,
    ],
  ];

  const ticket = (
    <div className="relative rounded-[20px] border-2 border-ink bg-cream text-ink shadow-[8px_8px_0_0_#2AABEE]">
      <div className="flex items-center justify-between gap-4 rounded-t-[18px] bg-ink px-5 py-4 text-cream sm:px-6">
        <div>
          <p className="font-display text-[1.05rem] uppercase leading-none tracking-[-0.01em]">Karma Labs</p>
          <p className={cn(MONO, "mt-1.5 text-[0.68rem] uppercase tracking-[0.16em] text-cream/60")}>Order ticket · Telegram</p>
        </div>
        <Send className="size-6 text-[#6cc8f5]" strokeWidth={2} aria-hidden="true" />
      </div>

      <div className="px-5 pb-5 pt-5 sm:px-6">
        {placed ? (
          <div>
            <p className={cn(MONO, "text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>Your order ID</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <p className={cn(MONO, "text-[1.55rem] font-bold leading-none tracking-[0.02em]")} aria-live="polite">
                {placed.id}
              </p>
              <button
                type="button"
                onClick={copyId}
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border-2 border-ink bg-yellow px-2.5 text-[0.78rem] font-extrabold shadow-[2px_2px_0_0_#111315] hover:bg-yellow-soft"
              >
                {copied ? (
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        ) : (
          <p className="font-display text-[1.35rem] uppercase leading-[0.95] tracking-[-0.02em]">{service ? service.name : "Your order"}</p>
        )}

        <dl className="mt-5 grid gap-2.5">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[4.75rem_1fr] items-baseline gap-3">
              <dt className={cn(MONO, "text-[0.68rem] uppercase tracking-[0.14em] text-muted")}>{k}</dt>
              <dd className={cn("min-w-0 break-words text-[0.93rem] font-bold", v ? "text-ink" : "text-subtle")}>{v ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Perforation */}
      <div aria-hidden="true" className="relative h-6">
        <span className="absolute -left-[13px] top-0 size-6 rounded-full border-2 border-ink bg-ink" />
        <span className="absolute -right-[13px] top-0 size-6 rounded-full border-2 border-ink bg-ink" />
        <span className="absolute inset-x-6 top-1/2 border-t-[3px] border-dashed border-ink/25" />
      </div>

      <div className="px-5 pb-6 pt-3 sm:px-6">
        {placed ? (
          <div className="space-y-3">
            <p className="text-[0.9rem] leading-relaxed text-muted">
              {placed.saved
                ? "Our team will message you on Telegram or by email to confirm the details. Keep your order ID to track it."
                : "Your order reached our team on Telegram. Order tracking isn't available for this one, so message us with your order ID if you need an update."}
            </p>
            {placed.saved && (
              <Link href={`/telegram-services/order/${placed.id}`} className={cn(TG_BUTTON, "h-12 w-full text-[0.95rem]")}>
                Track this order
                <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
              </Link>
            )}
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] border-2 border-ink bg-cream text-[0.95rem] font-extrabold text-ink shadow-[3px_3px_0_0_#111315] hover:bg-white"
            >
              <Send className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Message @{CONTACT.telegram}
            </a>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.85rem] leading-snug text-muted">No payment now. We confirm the price with you first.</p>
              <span
                aria-hidden="true"
                className={cn(
                  MONO,
                  "shrink-0 -rotate-[9deg] rounded-[8px] border-[3px] border-double border-[#1c7fb8] px-2.5 py-1 text-center text-[0.66rem] font-bold uppercase leading-tight tracking-[0.12em] text-[#1c7fb8]",
                )}
              >
                Pay after
                <br />
                we confirm
              </span>
            </div>
            {failure && (
              <div role="alert" className="mt-4 rounded-[10px] border-2 border-ink bg-coral px-4 py-3 text-sm font-bold text-ink">
                <p className="flex items-start gap-2">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  {failure}
                </p>
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline underline-offset-2">
                  Message @{CONTACT.telegram} on Telegram
                </a>
              </div>
            )}
            <button type="submit" disabled={sending} className={cn(TG_BUTTON, "mt-5 w-full")}>
              {sending ? (
                <>
                  <LoaderCircle className="size-5 animate-spin" strokeWidth={2.5} aria-hidden="true" />
                  Placing your order…
                </>
              ) : (
                <>
                  Place order
                  <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );

  /* ----------------------------------------------------------------- */

  if (placed) {
    return (
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="rounded-[20px] border-2 border-white/12 bg-ink-2 p-6 sm:p-9">
          <span className="grid size-14 place-items-center rounded-full border-2 border-ink bg-mint shadow-[4px_4px_0_0_#000]">
            <Check className="size-6 text-ink" strokeWidth={3.5} aria-hidden="true" />
          </span>
          <h3 className="mt-6 font-display text-[clamp(1.7rem,1.3rem+1.4vw,2.5rem)] uppercase leading-[0.95] tracking-[-0.03em] text-white">
            Order placed
          </h3>
          <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-white/75">
            Thanks{values.name.trim() ? `, ${values.name.trim().split(" ")[0]}` : ""}. Your {tsService(placed.service)?.name ?? "order"} for{" "}
            {tsNicheLabel(placed.niche, placed.nicheOther)} is in. Here&rsquo;s what happens next:
          </p>
          <ol className="mt-6 space-y-3">
            {[
              "Our team messages you on Telegram or by email to go over your project.",
              "We confirm the price and timing with you. You pay only after that.",
              "We get to work. Your order page shows each status change.",
            ].map((t, i) => (
              <li key={t} className="flex gap-3 text-white/85">
                <span
                  className={cn(MONO, "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#2AABEE] text-[0.75rem] font-bold text-white")}
                >
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={startOver}
            className="mt-8 font-extrabold text-white underline decoration-2 underline-offset-[5px] hover:decoration-[#2AABEE]"
          >
            Place another order
          </button>
        </div>
        <div className="lg:sticky lg:top-24">{ticket}</div>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
      <div className="min-w-0 space-y-6">
        {/* 1. Niche */}
        <Step n={1} title="Pick your niche" done={nicheDone} id="order-niche">
          <fieldset aria-describedby={errors.niche ? eid("niche") : undefined}>
            <legend className="sr-only">Your niche</legend>
            <div className="space-y-6">
              {TS_NICHE_GROUPS.map((g) => (
                <div key={g.id} role="group" aria-labelledby={`${uid}-group-${g.id}`}>
                  <p id={`${uid}-group-${g.id}`} className={cn(MONO, "mb-3 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-white/50")}>
                    {g.label}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {TS_NICHES.filter((n) => n.group === g.id).map((n) => {
                      const Icon = NICHE_ICONS[n.id] ?? CirclePlus;
                      const checked = values.niche === n.id;
                      return (
                        <label
                          key={n.id}
                          className={cn(
                            "group relative flex cursor-pointer select-none flex-col gap-2 rounded-[14px] border-2 p-3.5 transition-[background-color,border-color,box-shadow,transform] duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#6cc8f5]",
                            checked
                              ? "-translate-x-0.5 -translate-y-0.5 border-ink bg-yellow text-ink shadow-[4px_4px_0_0_#000]"
                              : "border-white/15 bg-ink text-white hover:border-white/50",
                            errors.niche && !checked && "border-[#ff9aa5]/60",
                          )}
                        >
                          <input
                            type="radio"
                            name="niche"
                            value={n.id}
                            checked={checked}
                            onChange={() => set("niche", n.id)}
                            className="sr-only"
                            data-field={n.id === TS_NICHES[0].id ? "niche" : undefined}
                          />
                          <span className="flex items-center justify-between">
                            <Icon className={cn("size-6", checked ? "text-ink" : "text-[#6cc8f5]")} strokeWidth={2} aria-hidden="true" />
                            {checked && <Check className="size-4" strokeWidth={3.5} aria-hidden="true" />}
                          </span>
                          <span className="text-[0.98rem] font-extrabold leading-tight">{n.label}</span>
                          <span className={cn("text-[0.78rem] leading-snug", checked ? "text-ink/70" : "text-white/50")}>{n.hint}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
          <ErrorText id={eid("niche")}>{errors.niche}</ErrorText>
          {values.niche === OTHER_TS_NICHE && (
            <div className="mt-5 max-w-md">
              {input("nicheOther", {
                label: "Your niche",
                placeholder: "e.g. Dating, VPN, e-commerce",
                maxLength: LIMITS.nicheOther,
                autoComplete: "off",
              })}
            </div>
          )}
        </Step>

        {/* 2. Service */}
        <Step n={2} title="Choose a service" done={!!service} id="order-service">
          <fieldset aria-describedby={errors.service ? eid("service") : undefined}>
            <legend className="sr-only">Service</legend>
            <div className="grid gap-4 md:grid-cols-2">
              {TS_SERVICES.map((s, i) => {
                const Icon = SERVICE_ICONS[s.id] ?? Bot;
                const checked = values.service === s.id;
                return (
                  <label
                    key={s.id}
                    className={cn(
                      "relative flex cursor-pointer select-none flex-col rounded-[16px] border-2 p-5 transition-[background-color,border-color,box-shadow,transform] duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#6cc8f5]",
                      checked
                        ? "-translate-x-0.5 -translate-y-0.5 border-ink bg-[#2AABEE] text-white shadow-[5px_5px_0_0_#000]"
                        : "border-white/15 bg-ink text-white hover:border-white/50",
                      errors.service && !checked && "border-[#ff9aa5]/60",
                    )}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={s.id}
                      checked={checked}
                      onChange={() => set("service", s.id)}
                      className="sr-only"
                      data-field={i === 0 ? "service" : undefined}
                    />
                    <span className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          "grid size-12 place-items-center rounded-[12px] border-2",
                          checked ? "border-ink bg-cream text-ink" : "border-white/20 text-[#6cc8f5]",
                        )}
                      >
                        <Icon className="size-6" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-6 place-items-center rounded-full border-2",
                          checked ? "border-ink bg-yellow text-ink" : "border-white/30",
                        )}
                      >
                        {checked && <Check className="size-3.5" strokeWidth={3.5} />}
                      </span>
                    </span>
                    <span className="mt-4 font-display text-[1.3rem] uppercase leading-none tracking-[-0.02em]">{s.name}</span>
                    <span className={cn("mt-2 text-[0.92rem] leading-relaxed", checked ? "text-white/90" : "text-white/65")}>{s.description}</span>
                    <span className={cn(MONO, "mt-4 text-[0.68rem] uppercase tracking-[0.14em]", checked ? "text-white/75" : "text-white/45")}>
                      You&rsquo;ll tell us
                    </span>
                    <ul className="mt-2 space-y-1">
                      {s.asks.map((a) => (
                        <li key={a} className="flex items-center gap-2 text-[0.88rem] font-semibold">
                          <span aria-hidden="true" className={cn("size-1.5 rounded-full", checked ? "bg-yellow" : "bg-[#6cc8f5]")} />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <ErrorText id={eid("service")}>{errors.service}</ErrorText>
        </Step>

        {/* 3. Details */}
        <Step n={3} title="Your details" done={ready} id="order-details">
          <div className="grid gap-5 sm:grid-cols-2">
            {input("name", { label: "Your name", autoComplete: "name", maxLength: LIMITS.name, placeholder: "Alex" })}
            {input("telegram", {
              label: "Telegram username",
              autoComplete: "off",
              placeholder: "@yourname",
              hint: "We'll message you here. No Telegram? Leave this empty and enter your email.",
            })}
            {input("email", {
              label: "Email",
              type: "email",
              autoComplete: "email",
              placeholder: "you@company.com",
              hint: "Needed only if you don't give a Telegram username.",
            })}

            {values.service === "channel-approval" && (
              <>
                {input("channelLink", { label: "Channel link", placeholder: "t.me/yourchannel", maxLength: LIMITS.channelLink, autoComplete: "off" })}
                <div className="sm:col-span-2">
                  {input("channelTopic", {
                    label: "What does the channel post?",
                    optional: true,
                    placeholder: "e.g. Daily crypto market updates",
                    maxLength: LIMITS.channelTopic,
                    autoComplete: "off",
                  })}
                </div>
              </>
            )}
            {values.service === "ads-approval-bot" && (
              <>
                {input("botName", {
                  label: "Bot name you'd like",
                  optional: true,
                  placeholder: "e.g. @yourbrand_bot",
                  maxLength: LIMITS.botName,
                  autoComplete: "off",
                })}
                <div className="sm:col-span-2">
                  {input("promotes", {
                    label: "What will your ads promote?",
                    placeholder: "A link or a short description, e.g. our casino's welcome offer",
                    maxLength: LIMITS.promotes,
                    autoComplete: "off",
                  })}
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label htmlFor={fid("message")} className="text-sm font-bold text-white">
                Anything else we should know? <span className="font-medium text-white/55">(optional)</span>
              </label>
              <textarea
                id={fid("message")}
                data-field="message"
                rows={4}
                maxLength={LIMITS.message}
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? eid("message") : undefined}
                placeholder="Target countries, deadlines, links…"
                className={cn(INPUT, "mt-2 resize-y py-3 leading-relaxed", errors.message && INPUT_ERROR)}
              />
              <ErrorText id={eid("message")}>{errors.message}</ErrorText>
            </div>
          </div>
          {!values.service && <p className="mt-5 text-[0.85rem] text-white/55">Pick a service above to see the questions for it.</p>}

          {/* Bots fill this in; people never see it. */}
          <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
            <label htmlFor={`${uid}-website`}>Website</label>
            <input id={`${uid}-website`} tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>
        </Step>
      </div>

      <div className="lg:sticky lg:top-24">{ticket}</div>
    </form>
  );
}
