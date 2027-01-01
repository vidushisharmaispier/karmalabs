"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { CircleAlert, LoaderCircle, Lock } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const INPUT =
  "h-12 w-full rounded-[10px] border-2 border-ink bg-cream px-4 text-[0.9375rem] font-medium text-ink focus:outline-none focus:shadow-[3px_3px_0_0_#D63D52]";

/** Team sign-in for the orders page. */
export function AdminLogin() {
  const id = useId();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) {
      setError("Enter the team password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      setError(data?.error?.message || "Couldn't sign in. Try again.");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto mt-10 w-full max-w-md rounded-[20px] border-2 border-ink bg-cream p-7 shadow-nb-lg">
      <span className="grid size-12 place-items-center rounded-full border-2 border-ink bg-yellow shadow-nb-sm">
        <Lock className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-h3">Team sign-in</h1>
      <p className="mt-2 text-sm text-muted">Telegram Services orders are for the Karma Labs team only.</p>
      <label htmlFor={id} className="mt-6 block text-sm font-bold">
        Password
      </label>
      <input
        id={id}
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setError("");
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(INPUT, "mt-2", error && "border-[#C2262E]")}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#B91C1C]">
          <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={buttonClasses({ size: "lg", className: "mt-6 w-full" })}>
        {busy && <LoaderCircle className="size-5 animate-spin" strokeWidth={2.5} aria-hidden="true" />}
        Sign in
      </button>
    </form>
  );
}
