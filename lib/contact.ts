export interface ContactFormValues {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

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
      if (v.length < 20) return "Add a bit more detail (at least 20 characters).";
      if (v.length > 2000) return "Keep your message under 2,000 characters.";
      return undefined;
  }
}

export function validateForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  (Object.keys(values) as (keyof ContactFormValues)[]).forEach((field) => {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  });
  return errors;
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
