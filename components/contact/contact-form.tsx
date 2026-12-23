"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Check, ChevronDown, CircleAlert, LoaderCircle, Mail } from "lucide-react";
import { services } from "@/data/services";
import { getNiches, OTHER_NICHE } from "@/data/niches";
import {
  contactEmailLinks,
  submitContactForm,
  submitErrorMessage,
  validateField,
  validateForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTACT } from "@/lib/constants";
import { CopyEmail } from "@/components/ui/copy-email";

const FIELD_ORDER: (keyof ContactFormValues)[] = ["name", "email", "company", "service", "niches", "otherNiche", "message"];
const ALL_TOUCHED = { name: true, email: true, company: true, service: true, niches: true, otherNiche: true, message: true };

const inputBase =
  "w-full rounded-[10px] border-2 bg-cream px-4 text-[0.9375rem] font-medium text-ink placeholder:font-normal placeholder:text-subtle transition-[box-shadow,border-color] duration-150 focus:outline-none focus:shadow-[3px_3px_0_0_#D63D52]";
const inputOk = "border-ink";
const inputErr = "border-[#C2262E] bg-[#FFF5F5] focus:shadow-[3px_3px_0_0_#C2262E]";

export function ContactForm({
  initialService = "",
  initialMessage = "",
  initialPlan = "",
}: {
  initialService?: string;
  initialMessage?: string;
  /** Plan key from a "Book an order" button; sent along so the email shows the order. */
  initialPlan?: string;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    company: "",
    service: services.some((s) => s.slug === initialService) ? initialService : "",
    message: initialMessage,
    niches: [],
    otherNiche: "",
    plan: initialPlan,
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "failed">("idle");
  const sentRef = useRef<HTMLDivElement>(null);
  const [failReason, setFailReason] = useState("");

  // The form is long, so bring the confirmation into view once it replaces it.
  useEffect(() => {
    if (status === "sent") sentRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const fieldId = (f: keyof ContactFormValues) => `${id}-${f}`;
  const errorId = (f: keyof ContactFormValues) => `${id}-${f}-error`;

  const nicheOptions = getNiches(values.service);
  const pickedNiches = values.niches ?? [];

  const recheckNiches = (next: ContactFormValues) => {
    const found = validateForm(next);
    setErrors((errs) => ({ ...errs, niches: found.niches, otherNiche: found.otherNiche }));
  };

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const field = e.target.name as keyof ContactFormValues;
    const value = e.target.value;
    setValues((v) => {
      const next: ContactFormValues = { ...v, [field]: value };
      // A new service has its own niche list: keep only picks that are still on it.
      if (field === "service") {
        const options = getNiches(value);
        next.niches = (v.niches ?? []).filter((n) => options.includes(n));
      }
      if ((field === "otherNiche" || field === "service") && touched.niches) recheckNiches(next);
      return next;
    });
    // Once a field has been visited, re-check it as the visitor types.
    if (touched[field] && field !== "otherNiche") setErrors((errs) => ({ ...errs, [field]: validateField(field, value) }));
  };

  const toggleNiche = (niche: string) => {
    setTouched((t) => ({ ...t, niches: true }));
    setValues((v) => {
      const current = v.niches ?? [];
      const next: ContactFormValues = {
        ...v,
        niches: current.includes(niche) ? current.filter((n) => n !== niche) : [...current, niche],
      };
      recheckNiches(next);
      return next;
    });
  };

  const onBlur = (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const field = e.target.name as keyof ContactFormValues;
    setTouched((t) => ({ ...t, [field]: true }));
    if (field === "otherNiche") {
      recheckNiches(values);
      return;
    }
    setErrors((errs) => ({ ...errs, [field]: validateField(field, e.target.value) }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateForm(values);
    setErrors(found);
    setTouched(ALL_TOUCHED);
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      await submitContactForm(values);
      setStatus("sent");
    } catch (err) {
      setFailReason(submitErrorMessage(err));
      setStatus("failed");
    }
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  if (status === "sent") {
    const serviceName = services.find((s) => s.slug === values.service)?.name;
    return (
      <m.div
        ref={sentRef}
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
          {serviceName ? ` about ${serviceName}` : ""}
          {values.plan ? " to confirm your order" : ""}.
        </p>
        <Button
          variant="secondary"
          className="mt-8"
          onClick={() => {
            setValues({ name: "", email: "", company: "", service: "", message: "", niches: [], otherNiche: "", plan: "" });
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

      {nicheOptions.length > 0 && (
        <fieldset aria-describedby={invalid("niches") ? errorId("niches") : `${id}-niches-hint`}>
          <legend className={label}>Your niche</legend>
          <p id={`${id}-niches-hint`} className="mt-1 text-sm text-muted">
            Pick every niche that fits. We use it to match the right accounts and communities.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {nicheOptions.map((n) => {
              const checked = pickedNiches.includes(n);
              return (
                <label
                  key={n}
                  className={cn(
                    "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-[background-color,box-shadow] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
                    checked
                      ? "border-ink bg-yellow text-ink shadow-[2px_2px_0_0_#111315]"
                      : "border-ink/25 bg-cream text-ink hover:border-ink",
                    invalid("niches") && !checked && "border-[#C2262E]/50",
                  )}
                >
                  <input
                    type="checkbox"
                    name="niches"
                    value={n}
                    checked={checked}
                    onChange={() => toggleNiche(n)}
                    className="sr-only"
                  />
                  {checked && <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />}
                  {n}
                </label>
              );
            })}
          </div>
          {fieldError("niches")}
          {pickedNiches.includes(OTHER_NICHE) && (
            <div className="mt-4">
              <label htmlFor={fieldId("otherNiche")} className={label}>
                Tell us your niche
              </label>
              <input
                id={fieldId("otherNiche")}
                name="otherNiche"
                type="text"
                value={values.otherNiche ?? ""}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={invalid("otherNiche")}
                aria-describedby={invalid("otherNiche") ? errorId("otherNiche") : undefined}
                className={cn(inputBase, "mt-2 h-12", invalid("otherNiche") ? inputErr : inputOk)}
                placeholder="e.g. Pet supplies"
              />
              {fieldError("otherNiche")}
            </div>
          )}
        </fieldset>
      )}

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
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="rounded-[10px] border-2 border-ink bg-coral px-4 py-3 text-sm font-bold text-ink"
          >
            <p className="flex items-start gap-2">
              <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <span>
                Your message wasn&rsquo;t sent. {failReason}
              </span>
            </p>
            <a
              href={contactEmailLinks(values).gmail}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-[8px] border-2 border-ink bg-cream px-3 py-1.5 text-ink shadow-[2px_2px_0_0_#111315] hover:bg-yellow"
            >
              <Mail className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Send it with Gmail instead
            </a>
            <p className="mt-2 text-[0.8rem] font-medium">
              Use another email app?{" "}
              <a href={contactEmailLinks(values).mailto} className="font-bold underline decoration-2 underline-offset-4">
                Open it
              </a>{" "}
              or <CopyEmail email={CONTACT.email} /> ({CONTACT.email}).
            </p>
          </m.div>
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
