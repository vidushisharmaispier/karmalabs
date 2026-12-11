"use client";

import { useId, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Check, ChevronDown, CircleAlert, LoaderCircle } from "lucide-react";
import { services } from "@/data/services";
import {
  submitContactForm,
  validateField,
  validateForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FIELD_ORDER: (keyof ContactFormValues)[] = ["name", "email", "company", "service", "message"];

const inputBase =
  "w-full rounded-[10px] border-2 bg-cream px-4 text-[0.9375rem] font-medium text-ink placeholder:font-normal placeholder:text-subtle transition-[box-shadow,border-color] duration-150 focus:outline-none focus:shadow-[3px_3px_0_0_#D63D52]";
const inputOk = "border-ink";
const inputErr = "border-[#C2262E] bg-[#FFF5F5] focus:shadow-[3px_3px_0_0_#C2262E]";

export function ContactForm({ initialService = "", initialMessage = "" }: { initialService?: string; initialMessage?: string }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    company: "",
    service: services.some((s) => s.slug === initialService) ? initialService : "",
    message: initialMessage,
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "failed">("idle");

  const fieldId = (f: keyof ContactFormValues) => `${id}-${f}`;
  const errorId = (f: keyof ContactFormValues) => `${id}-${f}-error`;

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const field = e.target.name as keyof ContactFormValues;
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    // Once a field has been visited, re-check it as the visitor types.
    if (touched[field]) setErrors((errs) => ({ ...errs, [field]: validateField(field, value) }));
  };

  const onBlur = (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const field = e.target.name as keyof ContactFormValues;
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((errs) => ({ ...errs, [field]: validateField(field, e.target.value) }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateForm(values);
    setErrors(found);
    setTouched({ name: true, email: true, company: true, service: true, message: true });
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      await submitContactForm(values);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  if (status === "sent") {
    const serviceName = services.find((s) => s.slug === values.service)?.name;
    return (
      <m.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-[420px] flex-col items-start justify-center"
        role="status"
      >
        <span className="grid size-14 place-items-center rounded-full border-2 border-ink bg-mint shadow-nb">
          <Check className="size-6 text-ink" strokeWidth={3.5} aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-h3 text-ink">Message sent</h2>
        <p className="mt-3 max-w-md leading-relaxed text-muted">
          Thanks, {values.name.trim().split(" ")[0]}. We&rsquo;ll reply to{" "}
          <span className="font-bold text-ink">{values.email.trim()}</span>
          {serviceName ? ` about ${serviceName}` : ""}.
        </p>
        <Button
          variant="secondary"
          className="mt-8"
          onClick={() => {
            setValues({ name: "", email: "", company: "", service: "", message: "" });
            setTouched({});
            setErrors({});
            setStatus("idle");
          }}
        >
          Send another message
        </Button>
      </m.div>
    );
  }

  const fieldError = (f: keyof ContactFormValues) =>
    touched[f] && errors[f] ? (
      <p id={errorId(f)} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#B91C1C]">
        <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        {errors[f]}
      </p>
    ) : null;

  const invalid = (f: keyof ContactFormValues) => Boolean(touched[f] && errors[f]);
  const label = "text-sm font-bold text-ink";

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-6" aria-describedby={`${id}-summary`}>
      <div id={`${id}-summary`} aria-live="polite" className="sr-only">
        {errorCount > 0 ? `${errorCount} field${errorCount > 1 ? "s need" : " needs"} attention.` : ""}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("name")} className={label}>
            Name
          </label>
          <input
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={invalid("name")}
            aria-describedby={invalid("name") ? errorId("name") : undefined}
            className={cn(inputBase, "mt-2 h-12", invalid("name") ? inputErr : inputOk)}
            placeholder="Your full name"
          />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor={fieldId("email")} className={label}>
            Email
          </label>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={invalid("email")}
            aria-describedby={invalid("email") ? errorId("email") : undefined}
            className={cn(inputBase, "mt-2 h-12", invalid("email") ? inputErr : inputOk)}
            placeholder="name@company.com"
          />
          {fieldError("email")}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("company")} className={label}>
            Company <span className="font-medium text-muted">(optional)</span>
          </label>
          <input
            id={fieldId("company")}
            name="company"
            type="text"
            autoComplete="organization"
            value={values.company}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={invalid("company")}
            aria-describedby={invalid("company") ? errorId("company") : undefined}
            className={cn(inputBase, "mt-2 h-12", invalid("company") ? inputErr : inputOk)}
            placeholder="Company name"
          />
          {fieldError("company")}
        </div>
        <div>
          <label htmlFor={fieldId("service")} className={label}>
            Service interested in
          </label>
          <div className="relative mt-2">
            <select
              id={fieldId("service")}
              name="service"
              value={values.service}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={invalid("service")}
              aria-describedby={invalid("service") ? errorId("service") : undefined}
              className={cn(
                inputBase,
                "h-12 appearance-none pr-10",
                !values.service && "font-normal text-subtle",
                invalid("service") ? inputErr : inputOk,
              )}
            >
              <option value="" disabled>
                Choose a service
              </option>
              <optgroup label="Services">
                {services
                  .filter((s) => s.kind === "service")
                  .map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Products">
                {services
                  .filter((s) => s.kind === "product")
                  .map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
              </optgroup>
              <option value="not-sure">Not sure yet</option>
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-[7px] border-2 border-ink bg-yellow">
              <ChevronDown className="size-4 text-ink" strokeWidth={2.75} aria-hidden="true" />
            </span>
          </div>
          {fieldError("service")}
        </div>
      </div>

      <div>
        <label htmlFor={fieldId("message")} className={label}>
          Message
        </label>
        <textarea
          id={fieldId("message")}
          name="message"
          rows={6}
          value={values.message}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={invalid("message")}
          aria-describedby={invalid("message") ? errorId("message") : `${id}-message-hint`}
          className={cn(inputBase, "mt-2 resize-y py-3 leading-relaxed", invalid("message") ? inputErr : inputOk)}
          placeholder="What are you building, and what would you like help with?"
        />
        {fieldError("message") ?? (
          <p id={`${id}-message-hint`} className="mt-2 text-sm text-muted">
            Goals, timelines and the communities or channels you care about all help.
          </p>
        )}
      </div>

      <AnimatePresence>
        {status === "failed" && (
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="flex items-center gap-2 rounded-[10px] border-2 border-ink bg-coral px-4 py-3 text-sm font-bold text-ink"
          >
            <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            Your message wasn&rsquo;t sent. Check your connection and try again.
          </m.p>
        )}
      </AnimatePresence>

      <div className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-muted">We reply by email.</p>
        <Button type="submit" size="lg" disabled={status === "submitting"} className="sm:min-w-[190px]">
          {status === "submitting" ? (
            <>
              <LoaderCircle className="size-4 animate-spin" strokeWidth={2.75} aria-hidden="true" />
              Sending
            </>
          ) : (
            "Send message"
          )}
        </Button>
      </div>
    </form>
  );
}
