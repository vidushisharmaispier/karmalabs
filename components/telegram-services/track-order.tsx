"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ArrowRight, CircleAlert } from "lucide-react";
import { normalizeOrderId, ORDER_ID_PATTERN } from "@/lib/telegram-orders";
import { cn } from "@/lib/utils";
import { INPUT, INPUT_ERROR, MONO, TG_BUTTON } from "./styles";

/** "Track an order": type an order ID, go to its status page. */
export function TrackOrder({ initial = "" }: { initial?: string }) {
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const orderId = normalizeOrderId(value);
    if (!ORDER_ID_PATTERN.test(orderId)) {
      setError("Enter your order ID as it appears on your ticket, like TGS-7K3Q9P2M.");
      return;
    }
    router.push(`/telegram-services/order/${orderId}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-xl">
      <label htmlFor={id} className={cn(MONO, "text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white/60")}>
        Order ID
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          placeholder="TGS-7K3Q9P2M"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(INPUT, MONO, "h-14 uppercase tracking-[0.06em] placeholder:normal-case", error && INPUT_ERROR)}
        />
        <button type="submit" className={cn(TG_BUTTON, "shrink-0")}>
          Track order
          <ArrowRight className="size-4" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#ff9aa5]">
          <CircleAlert className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          {error}
        </p>
      )}
    </form>
  );
}
