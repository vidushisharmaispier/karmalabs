import { getService } from "@/data/services";
import { formatNiches, validateForm, type ContactFormValues } from "@/lib/contact";
import { describePlan } from "@/lib/plans";
import { PaymentErrorCode } from "@/lib/payments/enums";
import { sendContactEmail } from "@/lib/server/mailer";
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

  try {
    const result = await sendContactEmail({
      name: values.name,
      email: values.email,
      company: values.company || undefined,
      serviceName,
      niches: values.niches?.length ? formatNiches(values.niches, values.otherNiche) : undefined,
      order: order ? { label: order.label, price: order.price } : undefined,
      message: values.message,
    });

    if (!result.sent) {
      return jsonError(
        503,
        PaymentErrorCode.GATEWAY_UNAVAILABLE,
        "Our contact form can’t send email right now. Please email us directly.",
      );
    }

    return jsonOk({ ok: true });
  } catch (err) {
    console.error("[contact:submit] failed to send email", err);
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to send your message right now.");
  }
}
