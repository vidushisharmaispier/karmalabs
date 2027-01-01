import { PaymentErrorCode } from "@/lib/payments/enums";
import { ADMIN_COOKIE, checkPassword, isAdminConfigured, newSession, sessionCookieOptions } from "@/lib/server/admin-auth";
import { checkRateLimit, getClientIp, jsonError, jsonOk, parseJsonBody } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/** Team sign-in for /admin/orders. */
export async function POST(request: Request) {
  const limit = checkRateLimit("admin:login", getClientIp(request), 5, 10 * 60_000);
  if (!limit.allowed) {
    return jsonError(429, PaymentErrorCode.RATE_LIMITED, "Too many attempts. Wait a few minutes and try again.", {
      headers: { "Retry-After": String(limit.resetAfterSeconds) },
    });
  }
  if (!isAdminConfigured()) {
    return jsonError(503, PaymentErrorCode.GATEWAY_UNAVAILABLE, "The orders page isn't set up yet: ORDERS_ADMIN_PASSWORD is missing.");
  }

  const parsed = await parseJsonBody(request, 2048);
  if (!parsed.ok) return parsed.response;
  const password = (parsed.data as { password?: unknown })?.password;
  if (typeof password !== "string" || !checkPassword(password)) {
    return jsonError(401, PaymentErrorCode.UNAUTHORIZED, "That password isn't right.", { field: "password" });
  }

  const session = newSession();
  const res = jsonOk({ ok: true });
  res.cookies.set(ADMIN_COOKIE, session.value, sessionCookieOptions(session.maxAge));
  return res;
}
