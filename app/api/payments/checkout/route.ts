import { PaymentCurrency, PaymentErrorCode } from "@/lib/payments/enums";
import { validateCheckoutPayload } from "@/lib/payments/validation";
import {
  rememberInvoicePlan,
  resolveBulkRedditPlan,
  resolveCartItems,
  resolvePlan,
} from "@/lib/server/catalog";
import {
  PaymentGatewayError,
  createInvoice,
  getExchangeRate,
} from "@/lib/server/ispier-client";
import {
  checkRateLimit,
  getClientIp,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/lib/server/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("payments:checkout", ip, 10, 60_000);
  if (!limit.allowed) {
    return jsonError(
      429,
      PaymentErrorCode.RATE_LIMITED,
      "Too many checkout attempts. Please wait a moment and try again.",
      { headers: { "Retry-After": String(limit.resetAfterSeconds) } },
    );
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validated = validateCheckoutPayload(parsed.data);
  if (!validated.ok) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, validated.message, {
      field: validated.field,
    });
  }

  const plan =
    validated.data.paymentKey === "reddit-comments-replies/bulk" && validated.data.bulkOrder
      ? resolveBulkRedditPlan(
          validated.data.bulkOrder.postsQty,
          validated.data.bulkOrder.commentsQty,
        )
      : validated.data.items
        ? resolveCartItems(validated.data.items, validated.data.serviceSlug)
        : resolvePlan(validated.data.paymentKey);
  if (!plan) {
    return jsonError(404, PaymentErrorCode.UNKNOWN_PLAN, "Selected plan was not found.", {
      field: "paymentKey",
    });
  }

  try {
    let amount = plan.amountUsd;
    if (validated.data.currency === PaymentCurrency.INR) {
      const { rate } = await getExchangeRate();
      amount = Math.round(plan.amountUsd * rate);
    }

    const invoice = await createInvoice({
      customerName: validated.data.customerName,
      customerEmail: validated.data.customerEmail,
      customerPhone: validated.data.customerPhone,
      amount,
      currency: validated.data.currency,
      paymentMethod: validated.data.paymentMethod,
      description: plan.description,
      cryptoNetwork: validated.data.cryptoNetwork,
    });

    rememberInvoicePlan(invoice.id, plan, {
      customerEmail: validated.data.customerEmail,
      customerName: validated.data.customerName,
    });

    return jsonOk(
      {
        ok: true,
        plan: {
          paymentKey: plan.paymentKey,
          serviceSlug: plan.serviceSlug,
          serviceName: plan.serviceName,
          planName: plan.planName,
          withAddon: plan.withAddon,
        },
        invoice,
      },
      201,
    );
  } catch (err) {
    if (err instanceof PaymentGatewayError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to create checkout session.");
  }
}
