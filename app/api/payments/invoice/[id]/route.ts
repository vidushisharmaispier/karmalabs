import { SITE } from "@/lib/constants";
import { InvoiceStatus, PaymentErrorCode } from "@/lib/payments/enums";
import { isValidUuid } from "@/lib/payments/validation";
import { getRememberedInvoicePlan } from "@/lib/server/catalog";
import { PaymentGatewayError, getInvoiceDetails } from "@/lib/server/ispier-client";
import { sendInvoiceEmailsOnce } from "@/lib/server/mailer";
import { checkRateLimit, getClientIp, jsonError, jsonOk } from "@/lib/server/security";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("payments:invoice", ip, 30, 60_000);
  if (!limit.allowed) {
    return jsonError(
      429,
      PaymentErrorCode.RATE_LIMITED,
      "Too many status requests. Please wait a moment.",
      { headers: { "Retry-After": String(limit.resetAfterSeconds) } },
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError(400, PaymentErrorCode.VALIDATION_ERROR, "Invalid invoice ID.", {
      field: "id",
    });
  }

  try {
    const details = await getInvoiceDetails(id);
    const invoice = details.publicStatus;
    let emailSent = false;

    if (invoice.status.toLowerCase() === InvoiceStatus.PAID) {
      const remembered = getRememberedInvoicePlan(id);
      const customerEmail = details.customerEmail || remembered?.customerEmail;
      const customerName = details.customerName || remembered?.customerName || "Customer";

      if (customerEmail) {
        try {
          const emailRes = await sendInvoiceEmailsOnce({
            invoiceId: invoice.id,
            customerName,
            customerEmail,
            serviceName: remembered?.plan.serviceName ?? (details.description || "Karma Labs Service"),
            planName: remembered?.plan.planName ?? "Order",
            quantity: remembered?.plan.quantity,
            addonLabel: remembered?.plan.withAddon ? remembered.plan.addonLabel : undefined,
            features: remembered?.plan.features,
            amount: invoice.amount,
            currency: invoice.currency,
            paymentMethod: invoice.paymentMethod,
            paidAt: details.paidAt,
            statusUrl: remembered?.plan.serviceSlug
              ? `${SITE.url}/checkout/${encodeURIComponent(remembered.plan.serviceSlug)}?invoice=${encodeURIComponent(invoice.id)}`
              : `${SITE.url}/pricing`,
          });
          emailSent = emailRes.sent;
        } catch (mailErr) {
          console.error("[payments:invoice] failed to send invoice email", mailErr);
        }
      }
    }

    return jsonOk({ ok: true, invoice, emailSent });
  } catch (err) {
    if (err instanceof PaymentGatewayError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, PaymentErrorCode.INTERNAL_ERROR, "Unable to fetch invoice status.");
  }
}
