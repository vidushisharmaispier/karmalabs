import { normalizeTelegram, validateTelegram } from "@/lib/contact";
import { BOT_BRAND, botBaseUrl, botHeaders } from "@/lib/server/telegram-bot";
import { chatError, chatOk, logBotRefusal, NOT_SET_UP, SESSION_PATTERN } from "@/lib/server/chat-route";
import { checkRateLimit, getClientIp, parseJsonBody } from "@/lib/server/security";

export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Live chat: a visitor's message, passed on to tg-comm-bot with the
 * site's API key so the key never reaches the browser.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit("chat:send", getClientIp(request), 20, 60_000);
  if (!limit.allowed) {
    return chatError(429, "You're sending messages too fast. Wait a moment and try again.", {
      "Retry-After": String(limit.resetAfterSeconds),
    });
  }

  const parsed = await parseJsonBody(request, 8 * 1024);
  if (!parsed.ok) return chatError(400, "Message couldn't be read.");
  const raw = (parsed.data ?? {}) as Record<string, unknown>;

  const sessionId = str(raw.sessionId, 100);
  const message = str(raw.message, 2000);
  const name = str(raw.name, 80);
  const email = str(raw.email, 200);
  const tgRaw = str(raw.tg_id, 40);

  if (!SESSION_PATTERN.test(sessionId)) return chatError(400, "Chat session is missing. Reload the page and try again.");
  if (!message) return chatError(400, "Write a message.");
  if (email && !EMAIL_PATTERN.test(email)) return chatError(400, "Enter a valid email.");
  if (tgRaw && validateTelegram(tgRaw)) return chatError(400, "Enter a valid Telegram username, like @yourname.");
  if (!email && !tgRaw) return chatError(400, "Enter your email or Telegram username, so we can reply.");

  const body = {
    sessionId,
    brand: BOT_BRAND,
    message,
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(tgRaw ? { tg_id: normalizeTelegram(tgRaw) } : {}),
  };

  try {
    const res = await fetch(`${botBaseUrl()}/api/send`, {
      method: "POST",
      headers: botHeaders(true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; sessionId?: string } | null;
    if (!res.ok || !data?.ok) {
      logBotRefusal(res.status);
      if (res.status === 401 || res.status === 403) return chatError(503, NOT_SET_UP);
      return chatError(502, data?.error || "Message wasn't delivered. Try again.");
    }
    return chatOk({ sessionId: data.sessionId || sessionId });
  } catch {
    return chatError(504, "Chat server didn't answer. Try again.");
  }
}
