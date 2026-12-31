import { getService } from "@/data/services";
import { formatNiches, normalizeTelegram, validateForm, type ContactFormValues } from "@/lib/contact";
import { describePlan } from "@/lib/plans";
import { PaymentErrorCode } from "@/lib/payments/enums";
import { sendContactEmail } from "@/lib/server/mailer";
import { sendToTelegramBot } from "@/lib/server/telegram-bot";
import {
  checkRateLimit,
  getClientIp,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/lib/server/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("contact:submit", ip, 8, 60_000);
  if (!limit.allowed) {
    return jsonError(
      429,
      PaymentErrorCode.RATE_LIMITED,
      "Too many messages sent. Please wait a minute and try again.",
      { headers: { "Retry-After": String(limit.resetAfterSeconds) } },
    );
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const raw = parsed.data as Partial<ContactFormValues>;
  const values: ContactFormValues = {
    name: typeof raw.name === "string" ? raw.name.trim() : "",
    email: typeof raw.email === "string" ? raw.email.trim() : "",
    company: typeof raw.company === "string" ? raw.company.trim() : "",
    service: typeof raw.service === "string" ? raw.service.trim() : "",
    message: typeof raw.message === "string" ? raw.message.trim() : "",
  };
  // The chat widget accepts a Telegram username instead of an email.
  if (typeof raw.telegram === "string") values.telegram = raw.telegram.trim();
  const page = typeof raw.page === "string" ? raw.page.trim().slice(0, 200) : "";
  // The contact page sends niches; the floating widget doesn't.
  if (Array.isArray(raw.niches)) {
    values.niches = raw.niches.filter((n): n is string => typeof n === "string").slice(0, 20);
    values.otherNiche = typeof raw.otherNiche === "string" ? raw.otherNiche.trim() : "";
  }

  const errors = validateForm(values);
  const firstField = (Object.keys(errors) as (keyof ContactFormValues)[]).find((k) => errors[k]);
  if (firstField) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, errors[firstField]!, {
      field: firstField,
    });
  }

  const serviceName = getService(values.service)?.name ?? values.service;
  // The plan's name and price come from our own data, never from the request.
  const order = typeof raw.plan === "string" ? describePlan(raw.plan, values.service) : undefined;

  const niches = values.niches?.length ? formatNiches(values.niches, values.otherNiche) : undefined;
  const tgId = values.telegram ? normalizeTelegram(values.telegram) : "";

  // 1. Telegram bot: every message goes here first.
  const botText = [
    `Service: ${serviceName}`,
    ...(order ? [`Order: ${order.label} ($${order.price.toLocaleString("en-US")})`] : []),
    ...(niches ? [`Niches: ${niches}`] : []),
    ...(values.company ? [`Company: ${values.company}`] : []),
    ...(page ? [`Page: ${page}`] : []),
    "",
    values.message,
  ].join("\n");
  const bot = await sendToTelegramBot({
    name: values.name,
    email: values.email || undefined,
    tgId: tgId || undefined,
    message: botText,
  });
  if (!bot.sent) console.error("[contact:submit] Telegram bot failed:", bot.reason);

  // 2. Email too, when SMTP is set up and we have an address to reply to.
  let emailed = false;
  if (values.email) {
    try {
      const result = await sendContactEmail({
        name: values.name,
        email: values.email,
        company: values.company || undefined,
        serviceName: tgId ? `${serviceName} (Telegram ${tgId})` : serviceName,
        niches,
        order: order ? { label: order.label, price: order.price } : undefined,
        message: values.message,
      });
      emailed = result.sent;
    } catch (err) {
      console.error("[contact:submit] failed to send email", err);
    }
  }

  if (!bot.sent && !emailed) {
    return jsonError(
      503,
      PaymentErrorCode.GATEWAY_UNAVAILABLE,
      "We couldn’t deliver your message right now. Please message us on Telegram or email us directly.",
    );
  }
  return jsonOk({ ok: true });
}
