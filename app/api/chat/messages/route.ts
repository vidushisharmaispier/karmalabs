import { botBaseUrl, botHeaders } from "@/lib/server/telegram-bot";
import { chatError, chatOk, logBotRefusal, NOT_SET_UP, SESSION_PATTERN } from "@/lib/server/chat-route";
import { checkRateLimit, getClientIp } from "@/lib/server/security";
import type { ChatMessage } from "@/lib/live-chat";

export const dynamic = "force-dynamic";

const toInt = (v: string | null) => {
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

/**
 * Live chat: messages for one visitor's session, read from tg-comm-bot
 * with the site's API key. Supports `limit`, `before` (older) and `after` (new).
 */
export async function GET(request: Request) {
  // The open chat checks for replies every 2.5 seconds.
  const limit = checkRateLimit("chat:messages", getClientIp(request), 150, 60_000);
  if (!limit.allowed) return chatError(429, "Too many requests.", { "Retry-After": String(limit.resetAfterSeconds) });

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") ?? "";
  if (!SESSION_PATTERN.test(sessionId)) return chatError(400, "Chat session is missing.");

  const params = new URLSearchParams({ sessionId });
  const after = toInt(url.searchParams.get("after"));
  const before = toInt(url.searchParams.get("before"));
  const count = Math.min(50, toInt(url.searchParams.get("limit")) || 30);
  if (after) params.set("after", String(after));
  else params.set("limit", String(count));
  if (before) params.set("before", String(before));

  try {
    const res = await fetch(`${botBaseUrl()}/api/messages?${params.toString()}`, {
      headers: botHeaders(),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; messages?: ChatMessage[]; hasMore?: boolean } | null;
    if (!res.ok || !data?.ok) {
      logBotRefusal(res.status);
      return chatError(res.status === 401 || res.status === 403 ? 503 : 502, NOT_SET_UP);
    }
    // Pass on only the fields the chat shows.
    const messages = (data.messages ?? []).map((m) => ({
      id: String(m.id),
      sender: m.sender === "agent" ? "agent" : "user",
      text: String(m.text ?? ""),
      ...(m.agentName ? { agentName: String(m.agentName) } : {}),
      timestamp: Number(m.timestamp) || 0,
    }));
    return chatOk({ messages, hasMore: Boolean(data.hasMore) });
  } catch {
    return chatError(504, "Chat server didn't answer.");
  }
}
