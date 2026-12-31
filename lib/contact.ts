import { getNiches, OTHER_NICHE } from "@/data/niches";
import { getService } from "@/data/services";
import { CONTACT } from "@/lib/constants";
import { describePlan } from "@/lib/plans";
import { gmailComposeUrl, mailtoUrl } from "@/lib/email-links";

export interface ContactFormValues {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  /** Niches picked on the contact page. The floating contact widget doesn't ask, so it leaves this out. */
  niches?: string[];
  /** The visitor's own niche, when "Other" is picked. */
  otherNiche?: string;
  /** Plan key from a "Book an order" button, e.g. "reddit-comments-replies/comments". */
  plan?: string;
  /**
   * Telegram username from the chat widget. When this is present (even
   * empty), an email OR a Telegram username is enough.
   */
  telegram?: string;
  /** Page the message was sent from, e.g. "/reddit". */
  page?: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const TEXT_FIELDS = ["name", "email", "company", "service", "message"] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(field: keyof ContactFormValues, value: string): string | undefined {
  const v = value.trim();
  switch (field) {
    case "name":
      if (!v) return "Enter your name.";
      if (v.length < 2) return "Name must be at least 2 characters.";
      return undefined;
    case "email":
      if (!v) return "Enter your email address.";
      if (!EMAIL_PATTERN.test(v)) return "Enter a valid email address, like name@company.com.";
      return undefined;
    case "company":
      if (v.length > 120) return "Company name must be 120 characters or fewer.";
      return undefined;
    case "service":
      if (!v) return "Choose the service you're interested in.";
      return undefined;
    case "message":
      if (!v) return "Tell us a little about what you need.";
      if (v.length < 10) return "Add a bit more detail (at least 10 characters).";
      if (v.length > 2000) return "Keep your message under 2,000 characters.";
      return undefined;
    default:
      return undefined;
  }
}

const TELEGRAM_PATTERN = /^@?[A-Za-z0-9_]{5,32}$/;

export function validateTelegram(value: string): string | undefined {
  const v = value.trim();
  if (!TELEGRAM_PATTERN.test(v)) return "Enter a valid Telegram username, like @yourname.";
  return undefined;
}

/** "@name" form of a Telegram username. */
export function normalizeTelegram(value: string): string {
  const v = value.trim();
  return v ? (v.startsWith("@") ? v : `@${v}`) : "";
}

/** Checks the niche picks against the service's list. */
export function validateNiches(service: string, niches: string[], otherNiche = ""): {
  niches?: string;
  otherNiche?: string;
} {
  const options = getNiches(service);
  if (options.length === 0) return {};
  if (niches.length === 0) return { niches: "Pick at least one niche." };
  if (niches.some((n) => !options.includes(n))) return { niches: "Pick niches from the list." };
  if (niches.includes(OTHER_NICHE)) {
    const v = otherNiche.trim();
    if (!v) return { otherNiche: "Tell us your niche." };
    if (v.length > 80) return { otherNiche: "Keep your niche under 80 characters." };
  }
  return {};
}

export function validateForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const emailOrTelegram = values.telegram !== undefined;
  TEXT_FIELDS.forEach((field) => {
    if (field === "email" && emailOrTelegram) return;
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  });
  if (emailOrTelegram) {
    // Chat widget: one way to reply is enough.
    const tg = (values.telegram ?? "").trim();
    const email = values.email.trim();
    if (!tg && !email) errors.email = "Enter your email or Telegram username.";
    else if (tg) {
      const error = validateTelegram(tg);
      if (error) errors.telegram = error;
    } else {
      const error = validateField("email", email);
      if (error) errors.email = error;
    }
  }
  if (values.niches !== undefined && !errors.service) {
    Object.assign(errors, validateNiches(values.service, values.niches, values.otherNiche));
  }
  return errors;
}

/** The niches as one readable line, with the visitor's own niche in place of "Other". */
export function formatNiches(niches: string[], otherNiche = ""): string {
  return niches.map((n) => (n === OTHER_NICHE ? `Other: ${otherNiche.trim()}` : n)).join(", ");
}

/**
 * Submits the contact form to /api/contact (Nodemailer).
 */
export async function submitContactForm(values: ContactFormValues): Promise<{ ok: true }> {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message || "Unable to send your message.");
  }

  return { ok: true };
}

/** What to tell the visitor when sending fails. */
export function submitErrorMessage(err: unknown): string {
  // fetch() itself failing means the request never reached the server.
  if (err instanceof TypeError) return "We couldn’t reach the server. Check your connection and try again.";
  return err instanceof Error && err.message ? err.message : "Your message wasn’t sent.";
}

/**
 * Email links with everything the visitor typed, so they can still send the
 * message if the form can't: Gmail in a browser tab, and a mailto: link for
 * desktop email apps.
 */
export function contactEmailLinks(values: ContactFormValues): { gmail: string; mailto: string } {
  const serviceName = getService(values.service)?.name ?? values.service;
  const order = values.plan ? describePlan(values.plan, values.service) : undefined;
  const lines = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    ...(values.company.trim() ? [`Company: ${values.company.trim()}`] : []),
    `Service: ${serviceName}`,
    ...(order ? [`Order: ${order.label} ($${order.price.toLocaleString("en-US")})`] : []),
    ...(values.niches?.length ? [`Niches: ${formatNiches(values.niches, values.otherNiche)}`] : []),
    "",
    values.message.trim(),
  ];
  const subject = order ? `Order: ${serviceName}, ${order.label}` : `Enquiry: ${serviceName}`;
  const body = lines.join("\n");
  return { gmail: gmailComposeUrl(CONTACT.email, subject, body), mailto: mailtoUrl(CONTACT.email, subject, body) };
}
