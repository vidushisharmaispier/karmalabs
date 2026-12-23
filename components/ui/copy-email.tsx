"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** Copies an email address, for visitors whose email links don't open anything. */
export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
        } catch {
          // Older browsers: select-and-copy fallback.
          const input = document.createElement("input");
          input.value = email;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          input.remove();
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }}
      className={cn("inline-flex items-center gap-1 font-bold underline decoration-2 underline-offset-4", className)}
      aria-live="polite"
    >
      {copied ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-3.5" strokeWidth={2.5} aria-hidden="true" />}
      {copied ? "Copied" : "copy our address"}
    </button>
  );
}
