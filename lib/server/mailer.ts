import nodemailer, { type Transporter } from "nodemailer";
import { CONTACT } from "@/lib/constants";
import {
  buildAdminOrderEmail,
  buildContactInquiryEmail,
  buildCustomerInvoiceEmail,
  type ContactEmailData,
  type InvoiceEmailData,
} from "./email-templates";

let cachedTransporter: Transporter | null = null;
const sentInvoiceEmails = new Set<string>();

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? "465");
  const secure = (process.env.SMTP_SECURE ?? "true").toLowerCase() === "true";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || (user ? `Karma Labs <${user}>` : "");
  const contactTo = process.env.CONTACT_TO_EMAIL?.trim() || user || CONTACT.email;

  if (!host || !user || !pass || !from) {
    return null;
  }

  return { host, port, secure, user, pass, from, contactTo };
}

function getTransporter(): { transporter: Transporter; from: string; contactTo: string } | null {
  const cfg = getSmtpConfig();
  if (!cfg) return null;

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });
  }

  return {
    transporter: cachedTransporter,
    from: cfg.from,
    contactTo: cfg.contactTo,
  };
}

export function isMailerConfigured(): boolean {
  return getSmtpConfig() !== null;
}

export async function sendInvoiceEmailsOnce(data: InvoiceEmailData): Promise<{ sent: boolean; skipped?: boolean }> {
  if (sentInvoiceEmails.has(data.invoiceId)) {
    return { sent: true, skipped: true };
  }

  const client = getTransporter();
  if (!client) {
    return { sent: false };
  }

  sentInvoiceEmails.add(data.invoiceId);

  try {
    const customerMsg = buildCustomerInvoiceEmail(data);
    const adminMsg = buildAdminOrderEmail(data);

    await Promise.all([
      client.transporter.sendMail({
        from: client.from,
        to: data.customerEmail,
        subject: customerMsg.subject,
        html: customerMsg.html,
        text: customerMsg.text,
      }),
      client.transporter.sendMail({
        from: client.from,
        to: client.contactTo,
        replyTo: data.customerEmail,
        subject: adminMsg.subject,
        html: adminMsg.html,
        text: adminMsg.text,
      }),
    ]);

    return { sent: true };
  } catch (err) {
    sentInvoiceEmails.delete(data.invoiceId);
    throw err;
  }
}

export async function sendContactEmail(data: ContactEmailData): Promise<{ sent: boolean }> {
  const client = getTransporter();
  if (!client) {
    return { sent: false };
  }

  const msg = buildContactInquiryEmail(data);
  await client.transporter.sendMail({
    from: client.from,
    to: client.contactTo,
    replyTo: data.email,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  });

  return { sent: true };
}
