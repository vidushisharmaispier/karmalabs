/**
 * Sends website messages to the Karma Labs Telegram bot (tg-comm-bot).
 *
 * This runs on the server only, so the API key is never sent to visitors'
 * browsers. Set it in .env (and in Vercel → Settings → Environment Variables):
 *
 *   TG_COMM_BOT_API_KEY=your-key
 *
 * TG_COMM_BOT_URL is optional and defaults to the bot's /api/send endpoint.
 *
 * The site's address is sent as the Origin, so these messages still get
 * through if the bot only accepts requests from ALLOWED_ORIGINS.
 */

import { SITE } from "@/lib/constants";
import { LIVE_CHAT_BRAND as BRAND } from "@/lib/live-chat";

const DEFAULT_URL = "https://tg-comm-bot.vercel.app/api/send";

/** The bot's address, e.g. https://tg-comm-bot.vercel.app */
export function botBaseUrl(): string {
  return new URL(process.env.TG_COMM_BOT_URL || DEFAULT_URL).origin;
}

/** Headers for every call to the bot. The key stays on the server. */
export function botHeaders(json = false): Record<string, string> {
  const apiKey = process.env.TG_COMM_BOT_API_KEY;
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    Origin: SITE.url,
    ...(apiKey ? { "x-api-key": apiKey } : {}),
  };
}

export { BRAND as BOT_BRAND };

export interface TelegramBotMessage {
  name?: string;
  /** Email or tg_id is required by the bot. */
  email?: string;
  /** Telegram username, with the leading @. */
  tgId?: string;
  message: string;
}

export type TelegramBotResult = { sent: true } | { sent: false; reason: string };

export async function sendToTelegramBot(msg: TelegramBotMessage): Promise<TelegramBotResult> {
  const url = process.env.TG_COMM_BOT_URL || DEFAULT_URL;

  const body: Record<string, string> = { brand: BRAND, message: msg.message };
  if (msg.name) body.name = msg.name;
  if (msg.email) body.email = msg.email;
  if (msg.tgId) body.tg_id = msg.tgId;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: botHeaders(true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !data?.ok) {
      return { sent: false, reason: data?.error || `Bot answered ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : "Bot unreachable" };
  }
}
