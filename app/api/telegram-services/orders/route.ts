import { tsNicheLabel, tsService } from "@/data/telegram-services";
import { PaymentErrorCode } from "@/lib/payments/enums";
import { SITE } from "@/lib/constants";
import { normalizeTelegram } from "@/lib/contact";
import { cleanOrderInput, validateOrder, type PlacedOrder, type TelegramOrderInput } from "@/lib/telegram-orders";
import { isDatabaseConfigured } from "@/lib/server/db";
import { createOrder, newOrderId, type TelegramOrder } from "@/lib/server/telegram-orders";
import { botBaseUrl, botHeaders, sendToTelegramBot } from "@/lib/server/telegram-bot";
import { checkRateLimit, getClientIp, jsonError, jsonOk, parseJsonBody } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/**
 * Sends the order to the bot's order endpoint (tg-comm-bot /api/order) as
 * JSON: the same fields the order form sends, plus the order ID.
 */
async function sendOrderToBot(id: string, input: TelegramOrderInput): Promise<{ sent: true } | { sent: false; reason: string }> {
  const url = `${botBaseUrl()}/api/order`;
  const body = { orderId: id, ...input, website: "" };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: botHeaders(true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || data?.ok === false) return { sent: false, reason: data?.error || `Bot answered ${res.status}` };
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : "Bot unreachable" };
  }
}

/** Plain-text version of the order, used only if /api/order fails. */
function fallbackText(id: string, input: TelegramOrderInput, saved: boolean): string {
  const service = tsService(input.service)?.name ?? input.service;
  return [
    `New Telegram Services order ${id}`,
    `Service: ${service}`,
    `Niche: ${tsNicheLabel(input.niche, input.nicheOther)}`,
    ...(input.channelLink ? [`Channel: ${input.channelLink}`] : []),
    ...(input.channelTopic ? [`Channel posts: ${input.channelTopic}`] : []),
    ...(input.promotes ? [`Ads promote: ${input.promotes}`] : []),
    ...(input.botName ? [`Bot name wanted: ${input.botName}`] : []),
    ...(input.telegram ? [`Telegram: ${normalizeTelegram(input.telegram)}`] : []),
    ...(input.email ? [`Email: ${input.email}`] : []),
    ...(input.message ? ["", input.message] : []),
    "",
    saved
      ? `Manage: ${SITE.url}/admin/orders?q=${id}`
      : "NOT SAVED: the orders database is not set up or didn't answer. Keep this message, it's the only copy.",
  ].join("\n");
}

/**
 * Places a Telegram Services order: saves it in Postgres with a new order ID
 * and sends it to the Telegram bot's /api/order endpoint.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit("telegram-services:order", getClientIp(request), 6, 10 * 60_000);
  if (!limit.allowed) {
    return jsonError(429, PaymentErrorCode.RATE_LIMITED, "Too many orders from your connection. Please wait a few minutes and try again.", {
      headers: { "Retry-After": String(limit.resetAfterSeconds) },
    });
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  // Hidden field that people never see; bots fill it in.
  const raw = parsed.data as Record<string, unknown>;
  if (typeof raw?.website === "string" && raw.website.trim() !== "") {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, "Your order couldn't be sent.");
  }

  const input = cleanOrderInput(raw);
  const errors = validateOrder(input);
  const firstField = Object.keys(errors)[0] as keyof typeof errors | undefined;
  if (firstField) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, errors[firstField]!, { field: firstField });
  }

  let order: TelegramOrder | null = null;
  if (isDatabaseConfigured()) {
    try {
      order = await createOrder(input);
    } catch (err) {
      console.error("[telegram-services:order] could not save the order:", err instanceof Error ? err.message : err);
    }
  } else {
    console.error("[telegram-services:order] DATABASE_URL is not set, so the order is only sent to Telegram.");
  }
  const saved = order !== null;
  const id = order?.id ?? newOrderId();

  // 1. The bot's order endpoint. 2. If that fails, the bot's plain message endpoint.
  let bot = await sendOrderToBot(id, input);
  if (!bot.sent) {
    console.error("[telegram-services:order] bot /api/order failed:", bot.reason);
    bot = await sendToTelegramBot({
      name: input.name,
      email: input.email || undefined,
      tgId: input.telegram ? normalizeTelegram(input.telegram) : undefined,
      message: fallbackText(id, input, saved),
    });
    if (!bot.sent) console.error("[telegram-services:order] bot /api/send failed too:", bot.reason);
  }

  if (!saved && !bot.sent) {
    return jsonError(
      503,
      PaymentErrorCode.GATEWAY_UNAVAILABLE,
      "We couldn't take your order right now. Please message us on Telegram and we'll set it up for you.",
    );
  }

  const placed: PlacedOrder = {
    id,
    status: order?.status ?? "new",
    niche: input.niche,
    nicheOther: input.nicheOther || null,
    service: input.service,
    createdAt: order?.createdAt ?? new Date().toISOString(),
    saved,
  };
  return jsonOk({ ok: true, order: placed }, 201);
}
