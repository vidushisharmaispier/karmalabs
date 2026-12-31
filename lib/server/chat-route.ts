import { NextResponse } from "next/server";

/** Visitor session IDs: the random ID the chat makes in the browser. */
export const SESSION_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

const NO_STORE = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };

/** Same response shape as the bot: { ok: false, error: "…" }. */
export function chatError(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json({ ok: false, error }, { status, headers: { ...NO_STORE, ...headers } });
}

export function chatOk<T extends object>(data: T) {
  return NextResponse.json({ ok: true, ...data }, { headers: NO_STORE });
}

/** What the visitor sees when the bot refuses the site's key. */
export const NOT_SET_UP = "Chat isn't available right now. Please message us on Telegram or email us.";

export function logBotRefusal(status: number) {
  if (status === 401 || status === 403) {
    console.error(
      "[chat] tg-comm-bot refused the request. Check TG_COMM_BOT_API_KEY in .env and in Vercel → Settings → Environment Variables.",
    );
  }
}
