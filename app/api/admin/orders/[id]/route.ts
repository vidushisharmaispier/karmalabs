import { cookies } from "next/headers";
import { PaymentErrorCode } from "@/lib/payments/enums";
import { ADMIN_COOKIE, isValidSession } from "@/lib/server/admin-auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { isStatusId, updateOrder } from "@/lib/server/telegram-orders";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/server/security";

export const dynamic = "force-dynamic";

const MAX_NOTES = 4000;

/** Team only: change an order's status and/or the team's notes. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!isValidSession(jar.get(ADMIN_COOKIE)?.value)) {
    return jsonError(401, PaymentErrorCode.UNAUTHORIZED, "Your session has ended. Sign in again.");
  }
  if (!isDatabaseConfigured()) {
    return jsonError(503, PaymentErrorCode.GATEWAY_UNAVAILABLE, "The orders database isn't set up: DATABASE_URL is missing.");
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const body = (parsed.data ?? {}) as { status?: unknown; teamNotes?: unknown };

  const change: { status?: Parameters<typeof updateOrder>[1]["status"]; teamNotes?: string } = {};
  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !isStatusId(body.status)) {
      return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, "Pick a status from the list.", { field: "status" });
    }
    change.status = body.status;
  }
  if (body.teamNotes !== undefined) {
    if (typeof body.teamNotes !== "string" || body.teamNotes.length > MAX_NOTES) {
      return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, `Keep notes under ${MAX_NOTES} characters.`, { field: "teamNotes" });
    }
    change.teamNotes = body.teamNotes;
  }
  if (change.status === undefined && change.teamNotes === undefined) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, "Nothing to change.");
  }

  const { id } = await params;
  try {
    const order = await updateOrder(id, change);
    if (!order) return jsonError(404, PaymentErrorCode.NOT_FOUND, "Order not found.");
    return jsonOk({ ok: true, order });
  } catch (err) {
    console.error("[admin:orders] update failed:", err instanceof Error ? err.message : err);
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Couldn't save the change. Try again.");
  }
}
