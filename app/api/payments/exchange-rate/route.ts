import { PaymentErrorCode } from "@/lib/payments/enums";
import { PaymentGatewayError, getExchangeRate } from "@/lib/server/ispier-client";
import { checkRateLimit, getClientIp, jsonError, jsonOk } from "@/lib/server/security";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("payments:exchange-rate", ip, 30, 60_000);
  if (!limit.allowed) {
    return jsonError(
      429,
      PaymentErrorCode.RATE_LIMITED,
      "Too many exchange rate requests. Please wait a moment.",
      { headers: { "Retry-After": String(limit.resetAfterSeconds) } },
    );
  }

  try {
    const exchangeRate = await getExchangeRate();
    return jsonOk({ ok: true, exchangeRate });
  } catch (err) {
    if (err instanceof PaymentGatewayError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to fetch exchange rate.");
  }
}
