import { getService } from "@/data/services";
import { validateForm, type ContactFormValues } from "@/lib/contact";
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

  const errors = validateForm(values);
  const firstField = (Object.keys(errors) as (keyof ContactFormValues)[]).find((k) => errors[k]);
  if (firstField) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, errors[firstField]!, {
      field: firstField,
    });
  }

  const serviceName = getService(values.service)?.name ?? values.service;

  try {
    const result = await sendContactEmail({
      name: values.name,
      email: values.email,
      company: values.company || undefined,
      serviceName,
      message: values.message,
    });

    if (!result.sent) {
      return jsonError(
        503,
        PaymentErrorCode.GATEWAY_UNAVAILABLE,
        "Email service is not configured yet. Please email us directly.",
      );
    }

    return jsonOk({ ok: true });
  } catch (err) {
    console.error("[contact:submit] failed to send email", err);
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to send your message right now.");
  }
}
