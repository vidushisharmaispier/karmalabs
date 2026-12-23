import { CONTACT, SITE } from "@/lib/constants";

export interface InvoiceEmailData {
  invoiceId: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  planName: string;
  quantity?: string;
  addonLabel?: string;
  features?: string[];
  amount: number;
  currency: string;
  paymentMethod: string;
  paidAt?: string;
  statusUrl?: string;
}

export interface ContactEmailData {
  name: string;
  email: string;
  company?: string;
  serviceName: string;
  /** e.g. "SaaS & software, Other: pet supplies" */
  niches?: string;
  /** Set when the visitor came from a "Book an order" button. */
  order?: { label: string; price: number };
  message: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMethodLabel(method: string): string {
  const map: Record<string, string> = {
    stripe: "Stripe (Card)",
    paypal: "PayPal",
    cryptomus: "Cryptomus (Crypto)",
    crypto_direct: "Direct Crypto",
    upi: "UPI",
  };
  return map[method.toLowerCase()] ?? method;
}

function formatMoney(amount: number, currency: string): string {
  if (currency.toUpperCase() === "INR") {
    return `₹${amount.toLocaleString("en-IN")} INR`;
  }
  return `$${amount.toLocaleString("en-US")} USD`;
}

/**
 * Customer payment confirmation + itemized invoice email template.
 */
export function buildCustomerInvoiceEmail(data: InvoiceEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = escapeHtml(data.customerName);
  const safeService = escapeHtml(data.serviceName);
  const safePlan = escapeHtml(data.planName);
  const safeInvoiceId = escapeHtml(data.invoiceId);
  const safeMethod = escapeHtml(formatMethodLabel(data.paymentMethod));
  const totalFormatted = formatMoney(data.amount, data.currency);
  const issuedDate = escapeHtml(
    data.paidAt ? new Date(data.paidAt).toUTCString() : new Date().toUTCString(),
  );

  const featuresHtml =
    data.features && data.features.length > 0
      ? `<ul style="margin:12px 0 0;padding-left:18px;color:#111315;font-size:14px;line-height:1.6;">
          ${data.features.map((f) => `<li style="margin-bottom:4px;">${escapeHtml(f)}</li>`).join("")}
         </ul>`
      : "";

  const statusButtonHtml = data.statusUrl
    ? `<div style="margin-top:24px;">
        <a href="${escapeHtml(data.statusUrl)}" style="display:inline-block;background:#D63D52;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 22px;border:2px solid #111315;border-radius:10px;">
          View Invoice &amp; Order Status
        </a>
       </div>`
    : "";

  const subject = `Payment Confirmed — ${data.serviceName} (${data.planName}) | ${SITE.name}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#F3EFE5;font-family:Inter,Arial,sans-serif;color:#111315;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFDF8;border:2px solid #111315;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="background:#111315;padding:22px 28px;color:#ffffff;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FFD454;">${SITE.name}</div>
        <h1 style="margin:8px 0 0;font-size:24px;line-height:1.15;color:#ffffff;">Payment Successful &amp; Invoice</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <div style="display:inline-block;background:#7ED6A4;border:2px solid #111315;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;">
          Paid &amp; Verified
        </div>
        <p style="margin:16px 0 0;font-size:15px;line-height:1.6;">
          Hi <strong>${safeName}</strong>, thank you for your order with <strong>${SITE.name}</strong>. Your payment has been received and your invoice is below.
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;background:#F3EFE5;border:2px solid #111315;border-radius:12px;">
          <tr>
            <td style="padding:16px 18px;border-bottom:2px solid #111315;">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#55595A;">Invoice Details</div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 18px;font-size:14px;line-height:1.6;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr><td style="color:#55595A;padding:3px 0;">Invoice ID</td><td align="right" style="font-weight:700;font-family:monospace;">${safeInvoiceId}</td></tr>
                <tr><td style="color:#55595A;padding:3px 0;">Date</td><td align="right" style="font-weight:600;">${issuedDate}</td></tr>
                <tr><td style="color:#55595A;padding:3px 0;">Service</td><td align="right" style="font-weight:700;">${safeService}</td></tr>
                <tr><td style="color:#55595A;padding:3px 0;">Plan</td><td align="right" style="font-weight:700;">${safePlan}${data.quantity ? ` (${escapeHtml(data.quantity)})` : ""}</td></tr>
                ${data.addonLabel ? `<tr><td style="color:#55595A;padding:3px 0;">Add-on</td><td align="right" style="font-weight:600;">${escapeHtml(data.addonLabel)}</td></tr>` : ""}
                <tr><td style="color:#55595A;padding:3px 0;">Payment Method</td><td align="right" style="font-weight:600;">${safeMethod}</td></tr>
                <tr>
                  <td style="padding-top:12px;border-top:2px solid #111315;font-weight:800;font-size:16px;">Total Paid</td>
                  <td align="right" style="padding-top:12px;border-top:2px solid #111315;font-weight:800;font-size:18px;color:#D63D52;">${escapeHtml(totalFormatted)}</td>
                </tr>
              </table>
              ${featuresHtml}
            </td>
          </tr>
        </table>

        ${statusButtonHtml}

        <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#55595A;">
          Our team will reach out shortly to begin onboarding. Need help? Reply to
          <a href="mailto:${CONTACT.email}" style="color:#111315;font-weight:700;">${CONTACT.email}</a>
          or message us on Telegram at
          <a href="https://t.me/${CONTACT.telegram}" style="color:#111315;font-weight:700;">@${CONTACT.telegram}</a>.
        </p>
      </td>
    </tr>
    <tr>
      <td style="background:#F3EFE5;border-top:2px solid #111315;padding:16px 28px;font-size:12px;color:#55595A;">
        ${SITE.name} &bull; ${SITE.domain} &bull; ${CONTACT.email} &bull; Telegram @${CONTACT.telegram}
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `${SITE.name} — Payment Confirmed & Invoice`,
    ``,
    `Hi ${data.customerName},`,
    `Thank you for your payment. Here are your invoice details:`,
    ``,
    `Invoice ID: ${data.invoiceId}`,
    `Service: ${data.serviceName}`,
    `Plan: ${data.planName}${data.quantity ? ` (${data.quantity})` : ""}`,
    ...(data.addonLabel ? [`Add-on: ${data.addonLabel}`] : []),
    `Payment Method: ${formatMethodLabel(data.paymentMethod)}`,
    `Total Paid: ${totalFormatted}`,
    ...(data.statusUrl ? [`Order Status: ${data.statusUrl}`] : []),
    ``,
    `Questions? Email ${CONTACT.email} or Telegram @${CONTACT.telegram}`,
  ].join("\n");

  return { subject, html, text };
}

/**
 * Internal admin notification email when a customer pays.
 */
export function buildAdminOrderEmail(data: InvoiceEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const totalFormatted = formatMoney(data.amount, data.currency);
  const subject = `[New Paid Order] ${data.serviceName} — ${data.planName} (${totalFormatted})`;

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="font-family:Inter,Arial,sans-serif;color:#111315;background:#F3EFE5;padding:20px;">
  <div style="max-width:560px;margin:0 auto;background:#FFFDF8;border:2px solid #111315;border-radius:14px;padding:22px;">
    <h2 style="margin:0 0 12px;">New Paid Order Received</h2>
    <p style="margin:4px 0;"><strong>Invoice ID:</strong> ${escapeHtml(data.invoiceId)}</p>
    <p style="margin:4px 0;"><strong>Customer:</strong> ${escapeHtml(data.customerName)} (${escapeHtml(data.customerEmail)})</p>
    <p style="margin:4px 0;"><strong>Service:</strong> ${escapeHtml(data.serviceName)}</p>
    <p style="margin:4px 0;"><strong>Plan:</strong> ${escapeHtml(data.planName)}${data.quantity ? ` (${escapeHtml(data.quantity)})` : ""}</p>
    ${data.addonLabel ? `<p style="margin:4px 0;"><strong>Add-on:</strong> ${escapeHtml(data.addonLabel)}</p>` : ""}
    <p style="margin:4px 0;"><strong>Method:</strong> ${escapeHtml(formatMethodLabel(data.paymentMethod))}</p>
    <p style="margin:8px 0 0;font-size:18px;"><strong>Amount:</strong> ${escapeHtml(totalFormatted)}</p>
  </div>
</body>
</html>`;

  const text = [
    `New Paid Order Received`,
    `Invoice ID: ${data.invoiceId}`,
    `Customer: ${data.customerName} (${data.customerEmail})`,
    `Service: ${data.serviceName}`,
    `Plan: ${data.planName}`,
    `Method: ${formatMethodLabel(data.paymentMethod)}`,
    `Amount: ${totalFormatted}`,
  ].join("\n");

  return { subject, html, text };
}

/**
 * Contact / inquiry email sent to CONTACT_TO_EMAIL.
 */
export function buildContactInquiryEmail(data: ContactEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const orderLine = data.order ? `${data.order.label} ($${data.order.price.toLocaleString("en-US")})` : "";
  const subject = data.order
    ? `[Karma Labs Order] ${data.serviceName}: ${orderLine} — ${data.name}`
    : `[Karma Labs Contact] ${data.serviceName} — ${data.name}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="font-family:Inter,Arial,sans-serif;color:#111315;background:#F3EFE5;padding:20px;">
  <div style="max-width:560px;margin:0 auto;background:#FFFDF8;border:2px solid #111315;border-radius:14px;padding:22px;">
    <h2 style="margin:0 0 12px;">${data.order ? "New Order Booking" : "New Contact Message"}</h2>
    <p style="margin:4px 0;"><strong>Name:</strong> ${escapeHtml(data.name)}</p>
    <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(data.email)}</p>
    ${data.company ? `<p style="margin:4px 0;"><strong>Company:</strong> ${escapeHtml(data.company)}</p>` : ""}
    <p style="margin:4px 0;"><strong>Service:</strong> ${escapeHtml(data.serviceName)}</p>
    ${data.order ? `<p style="margin:4px 0;"><strong>Order:</strong> ${escapeHtml(orderLine)}</p>` : ""}
    ${data.niches ? `<p style="margin:4px 0;"><strong>Niches:</strong> ${escapeHtml(data.niches)}</p>` : ""}
    <div style="margin-top:14px;padding:14px;background:#F3EFE5;border:2px solid #111315;border-radius:10px;white-space:pre-wrap;">${escapeHtml(data.message)}</div>
  </div>
</body>
</html>`;

  const text = [
    data.order ? `New Order Booking` : `New Contact Message`,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    ...(data.company ? [`Company: ${data.company}`] : []),
    `Service: ${data.serviceName}`,
    ...(data.order ? [`Order: ${orderLine}`] : []),
    ...(data.niches ? [`Niches: ${data.niches}`] : []),
    ``,
    data.message,
  ].join("\n");

  return { subject, html, text };
}
