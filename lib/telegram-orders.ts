import { OTHER_TS_NICHE, TS_NICHES, TS_SERVICES, type TsNicheId, type TsServiceId } from "@/data/telegram-services";
import { validateField, validateTelegram } from "@/lib/contact";

/**
 * Telegram Services orders: the fields, the checks and the order ID format.
 * Used by the order form in the browser and by the API on the server, so
 * both apply the same rules.
 */

export interface TelegramOrderInput {
  niche: string;
  /** The customer's own niche when "Other" is picked. */
  nicheOther: string;
  service: string;
  name: string;
  /** Telegram username. A Telegram username or an email is required. */
  telegram: string;
  email: string;
  /** Channel Approval: the channel's link or @username. */
  channelLink: string;
  /** Channel Approval: what the channel posts (optional). */
  channelTopic: string;
  /** Ads Approval Bot: what the ads promote, as a link or a short description. */
  promotes: string;
  /** Ads Approval Bot: the bot name the customer would like (optional). */
  botName: string;
  message: string;
}

export type TelegramOrderErrors = Partial<Record<keyof TelegramOrderInput, string>>;

export const EMPTY_ORDER: TelegramOrderInput = {
  niche: "",
  nicheOther: "",
  service: "",
  name: "",
  telegram: "",
  email: "",
  channelLink: "",
  channelTopic: "",
  promotes: "",
  botName: "",
  message: "",
};

export const LIMITS = {
  name: 80,
  nicheOther: 60,
  channelLink: 120,
  channelTopic: 200,
  promotes: 300,
  botName: 64,
  message: 1500,
} as const;

const CHANNEL_LINK = /^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/\+?[A-Za-z0-9_-]{3,64}\/?$/i;
const CHANNEL_USERNAME = /^@?[A-Za-z0-9_]{5,32}$/;

export function isNicheId(v: string): v is TsNicheId {
  return TS_NICHES.some((n) => n.id === v);
}

export function isServiceId(v: string): v is TsServiceId {
  return TS_SERVICES.some((s) => s.id === v);
}

/** Trims every field and drops anything that isn't a string. */
export function cleanOrderInput(raw: unknown): TelegramOrderInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out = { ...EMPTY_ORDER };
  (Object.keys(EMPTY_ORDER) as (keyof TelegramOrderInput)[]).forEach((k) => {
    out[k] = typeof r[k] === "string" ? (r[k] as string).trim() : "";
  });
  // Fields that don't belong to the chosen service are not kept.
  if (out.service !== "channel-approval") {
    out.channelLink = "";
    out.channelTopic = "";
  }
  if (out.service !== "ads-approval-bot") {
    out.promotes = "";
    out.botName = "";
  }
  if (out.niche !== OTHER_TS_NICHE) out.nicheOther = "";
  return out;
}

function tooLong(value: string, max: number, what: string): string | undefined {
  return value.length > max ? `Keep ${what} under ${max} characters.` : undefined;
}

export function validateOrder(v: TelegramOrderInput): TelegramOrderErrors {
  const e: TelegramOrderErrors = {};

  if (!v.niche) e.niche = "Pick your niche.";
  else if (!isNicheId(v.niche)) e.niche = "Pick a niche from the list.";
  else if (v.niche === OTHER_TS_NICHE) {
    if (v.nicheOther.length < 2) e.nicheOther = "Tell us your niche.";
    else e.nicheOther = tooLong(v.nicheOther, LIMITS.nicheOther, "your niche");
  }

  if (!v.service) e.service = "Choose a service.";
  else if (!isServiceId(v.service)) e.service = "Choose a service from the list.";

  e.name = validateField("name", v.name) ?? tooLong(v.name, LIMITS.name, "your name");

  if (!v.telegram && !v.email) {
    e.telegram = "Enter your Telegram username or your email.";
  } else {
    if (v.telegram) e.telegram = validateTelegram(v.telegram);
    if (v.email) e.email = validateField("email", v.email);
  }

  if (v.service === "channel-approval") {
    if (!v.channelLink) e.channelLink = "Enter your channel link.";
    else if (!CHANNEL_LINK.test(v.channelLink) && !CHANNEL_USERNAME.test(v.channelLink))
      e.channelLink = "Enter a channel link like t.me/yourchannel, or its @username.";
    e.channelTopic = tooLong(v.channelTopic, LIMITS.channelTopic, "this");
  }

  if (v.service === "ads-approval-bot") {
    if (v.promotes.length < 3) e.promotes = "Tell us what your ads promote.";
    else e.promotes = tooLong(v.promotes, LIMITS.promotes, "this");
    e.botName = tooLong(v.botName, LIMITS.botName, "the bot name");
  }

  e.message = tooLong(v.message, LIMITS.message, "your note");

  (Object.keys(e) as (keyof TelegramOrderErrors)[]).forEach((k) => e[k] === undefined && delete e[k]);
  return e;
}

/* Order IDs look like TGS-7K3Q9P2M: easy to read out, with no 0/O or 1/I mix-ups. */
export const ORDER_ID_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ORDER_ID_PATTERN = /^TGS-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/;

/** "tgs-7k3q9p2m", " 7K3Q9P2M " and "TGS 7K3Q9P2M" all become "TGS-7K3Q9P2M". */
export function normalizeOrderId(input: string): string {
  const raw = input.trim().toUpperCase().replace(/[\s_]+/g, "-");
  const code = raw.startsWith("TGS-") ? raw.slice(4) : raw.startsWith("TGS") ? raw.slice(3) : raw;
  return `TGS-${code.replace(/-/g, "")}`;
}

/** What the browser gets back after placing an order. */
export interface PlacedOrder {
  id: string;
  status: string;
  niche: string;
  nicheOther: string | null;
  service: string;
  createdAt: string;
  /** False when the database was unavailable and the order only reached the team on Telegram. */
  saved: boolean;
}
