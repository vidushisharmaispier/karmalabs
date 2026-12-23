"use client";

import { useEffect, useState } from "react";
import type { RedditAccount } from "@/data/reddit-accounts";
import { AccountCard } from "./account-card";

/** Whole days between the day an account was added and today, in the visitor's time zone. */
function daysSince(addedOn: string, now: Date): number {
  const [y, m, d] = addedOn.split("-").map(Number);
  const added = new Date(y, m - 1, d).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((today - added) / 86_400_000));
}

function addedLabel(days: number): string {
  if (days === 0) return "Added today";
  if (days === 1) return "Added 1 day ago";
  if (days < 30) return `Added ${days} days ago`;
  const months = Math.floor(days / 30);
  return `Added ${months} month${months > 1 ? "s" : ""} ago`;
}

/** Grid of every account card, each labelled with when it was added. */
export function AccountGallery({ accounts }: { accounts: RedditAccount[] }) {
  // Relative dates depend on the visitor's clock, so they're worked out after the page loads.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
      {accounts.map((a, i) => (
        <li key={a.screenshot.src}>
          <AccountCard account={a} index={i} added={now ? addedLabel(daysSince(a.addedOn, now)) : undefined} />
        </li>
      ))}
    </ul>
  );
}
