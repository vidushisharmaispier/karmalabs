import { PaymentErrorCode } from "@/lib/payments/enums";
import { validateConfirmPayload } from "@/lib/payments/validation";
import { PaymentGatewayError, confirmPayment } from "@/lib/server/ispier-client";
import {
  checkRateLimit,
  getClientIp,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/lib/server/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("payments:confirm", ip, 10, 60_000);
  if (!limit.allowed) {
    return jsonError(
      429,
      PaymentErrorCode.RATE_LIMITED,
      "Too many confirmation attempts. Please wait a moment.",
      { headers: { "Retry-After": String(limit.resetAfterSeconds) } },
    );
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validated = validateConfirmPayload(parsed.data);
  if (!validated.ok) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, validated.message, {
      field: validated.field,
    });
  }

  try {
    const result = await confirmPayment(validated.data.invoiceId, validated.data.reference);
    return jsonOk({ ok: true, ...result });
  } catch (err) {
    if (err instanceof PaymentGatewayError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to confirm payment.");
  }
}
