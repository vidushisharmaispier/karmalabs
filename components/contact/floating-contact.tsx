"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Check, CircleAlert, LoaderCircle, Mail, MessageCircle, Send, X } from "lucide-react";
import { services } from "@/data/services";
import { CONTACT } from "@/lib/constants";
import {
  submitContactForm,
  validateField,
  validateForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  company: "",
  service: services[0]?.slug ?? "",
  message: "",
};

const fieldClass =
  "w-full rounded-[10px] border-2 border-ink bg-paper px-3.5 text-sm font-medium text-ink placeholder:font-normal placeholder:text-subtle transition-[box-shadow] duration-150 focus:bg-cream focus:outline-none focus:shadow-[3px_3px_0_0_#D63D52]";

export function FloatingContact() {
  const pathname = usePathname();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "failed">("idle");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname === "/contact") return null;

  const updateField = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateForm(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setStatus("submitting");
    try {
      await submitContactForm(values);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setStatus("idle");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <m.div
            id={`${id}-panel`}
            role="dialog"
            aria-label="Quick contact form"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-[min(92vw,360px)] overflow-hidden rounded-[20px] border-2 border-ink bg-cream shadow-nb-lg"
          >
            <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-3 text-white">
              <div>
                <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-yellow">
                  Quick contact
                </p>
                <p className="text-sm font-bold leading-tight">Message Karma Labs</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close contact form"
                className="grid size-8 place-items-center rounded-full border-2 border-white/25 text-white transition-colors hover:bg-white/15"
              >
                <X className="size-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="p-4">
              {status === "sent" ? (
                <div className="py-4 text-center" role="status">
                  <span className="mx-auto grid size-11 place-items-center rounded-full border-2 border-ink bg-mint shadow-nb-sm">
                    <Check className="size-5 text-ink" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-ink">Message sent!</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    We&rsquo;ll reply to <span className="font-bold text-ink">{values.email}</span> shortly.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button type="button" size="sm" variant="secondary" onClick={resetForm}>
                      Send another
                    </Button>
                    <Button type="button" size="sm" variant="primary" onClick={() => setOpen(false)}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                  <div>
                    <input
                      type="text"
                      placeholder="Your name *"
                      value={values.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={cn(fieldClass, "h-10", errors.name && "border-[#C2262E]")}
                    />
                    {errors.name && <p className="mt-1 text-xs font-semibold text-[#C2262E]">{errors.name}</p>}
                  </div>

                  <div>
                    <input
                      type="email"
                      placeholder="Email address *"
                      value={values.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={cn(fieldClass, "h-10", errors.email && "border-[#C2262E]")}
                    />
                    {errors.email && <p className="mt-1 text-xs font-semibold text-[#C2262E]">{errors.email}</p>}
                  </div>

                  <div>
                    <select
                      aria-label="Service interested in"
                      value={values.service}
                      onChange={(e) => updateField("service", e.target.value)}
                      className={cn(fieldClass, "h-10")}
                    >
                      {services.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <textarea
                      rows={3}
                      placeholder="How can we help? (min. 20 chars) *"
                      value={values.message}
                      onChange={(e) => updateField("message", e.target.value)}
                      className={cn(fieldClass, "py-2.5 resize-none", errors.message && "border-[#C2262E]")}
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs font-semibold text-[#C2262E]">{errors.message}</p>
                    )}
                  </div>

                  {status === "failed" && (
                    <div className="flex items-center gap-2 rounded-[10px] border-2 border-[#C2262E] bg-[#FFF5F5] px-3 py-2 text-xs font-semibold text-[#C2262E]">
                      <CircleAlert className="size-4 shrink-0" />
                      <span>Could not send. Try email or Telegram below.</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    size="sm"
                    disabled={status === "submitting"}
                    className="w-full"
                  >
                    {status === "submitting" ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Sending…
                      </>
                    ) : (
                      "Send message"
                    )}
                  </Button>
                </form>
              )}

              <div className="mt-3 flex items-center justify-between border-t-2 border-ink/10 pt-2.5 text-[11px] font-bold text-muted">
                <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-1 hover:text-ink">
                  <Mail className="size-3" /> Email
                </a>
                <a
                  href={`https://t.me/${CONTACT.telegram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink"
                >
                  <Send className="size-3" /> @{CONTACT.telegram}
                </a>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-label={open ? "Close quick contact" : "Open quick contact"}
        onClick={() => setOpen((v) => !v)}
        className="grid size-14 place-items-center rounded-full border-2 border-ink bg-red text-white shadow-nb transition-[translate,box-shadow,background-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-red-deep hover:shadow-nb-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
      >
        {open ? (
          <X className="size-6" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <MessageCircle className="size-6" strokeWidth={2.5} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
