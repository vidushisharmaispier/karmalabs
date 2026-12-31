/**
 * Live chat with the Karma Labs Telegram bot (tg-comm-bot).
 *
 * The browser talks to this site's own /api/chat routes, which add the
 * bot's API key on the server (TG_COMM_BOT_API_KEY), so the key is never
 * visible to visitors.
 *
 * Each visitor gets a session ID saved in their browser, so their
 * conversation (and your replies from Telegram) comes back when they return.
 */

/** Change per site: "KarmaLabs" | "jessipinkme" | "ZenWolf" | "RebelPhantom". Routes to that brand's Telegram. */
export const LIVE_CHAT_BRAND = "KarmaLabs";

/** Polling interval for new replies while the chat is open. */
export const POLL_MS = 2500;

export interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  agentName?: string;
  timestamp: number;
}

export interface ChatContact {
  name?: string;
  email?: string;
  tg_id?: string;
}

const SESSION_KEY = `qc_session_${LIVE_CHAT_BRAND}`;
const CONTACT_KEY = `qc_contact_${LIVE_CHAT_BRAND}`;

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** The visitor's session ID, created on first use. Works even if storage is blocked. */
export function getSessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = newId();
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return newId();
  }
}

/** How the visitor asked to be reached, saved after their first message. */
export function loadContact(): ChatContact | null {
  try {
    const raw = localStorage.getItem(CONTACT_KEY);
    return raw ? (JSON.parse(raw) as ChatContact) : null;
  } catch {
    return null;
  }
}

export function saveContact(contact: ChatContact | null): void {
  try {
    if (contact) localStorage.setItem(CONTACT_KEY, JSON.stringify(contact));
    else localStorage.removeItem(CONTACT_KEY);
  } catch {
    // Storage blocked: the chat still works for this visit.
  }
}

const FIRST_KEY = `qc_first_${LIVE_CHAT_BRAND}`;

/** The details the visitor's first message was sent with, so it keeps showing them after a change. */
export function loadFirstDetails(): ChatContact | null {
  try {
    const raw = localStorage.getItem(FIRST_KEY);
    return raw ? (JSON.parse(raw) as ChatContact) : null;
  } catch {
    return null;
  }
}

export function saveFirstDetails(contact: ChatContact): void {
  try {
    localStorage.setItem(FIRST_KEY, JSON.stringify(contact));
  } catch {
    // Storage blocked: the card falls back to the current details.
  }
}

/** Send a visitor message. Email or tg_id is required by the bot; name is optional. */
export async function sendQuickChat(sessionId: string, contact: ChatContact, message: string): Promise<void> {
  const res = await fetch("/api/chat/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, ...contact, message }),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed to send");
}

/**
 * Messages for a session. Pass `before` to page back through older
 * messages, or `after` to get only new ones.
 */
export async function fetchMessages(
  sessionId: string,
  opts: { limit?: number; before?: number; after?: number } = {},
): Promise<{ messages: ChatMessage[]; hasMore: boolean }> {
  const params = new URLSearchParams({ sessionId });
  if (opts.after) params.set("after", String(opts.after));
  else params.set("limit", String(opts.limit ?? 30));
  if (opts.before) params.set("before", String(opts.before));

  const res = await fetch(`/api/chat/messages?${params.toString()}`, { cache: "no-store" });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; messages?: ChatMessage[]; hasMore?: boolean } | null;
  if (!res.ok || !data?.ok) throw new Error("Could not load messages");
  return { messages: data.messages ?? [], hasMore: Boolean(data.hasMore) };
}

/** Timestamps may be seconds or milliseconds; this gives milliseconds for display. */
export function toMillis(ts: number): number {
  return ts < 1e12 ? ts * 1000 : ts;
}
