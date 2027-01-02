"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics (visitors and page views). Turn it on in Vercel:
 * your project → Analytics → Enable. It only sends data on the deployed site.
 *
 * Before anything is sent:
 * - the team's admin pages (/admin/...) are left out, so they don't count as visitors;
 * - order IDs in order-status links become [id], so they don't end up in the stats.
 */
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  let url: URL;
  try {
    url = new URL(event.url);
  } catch {
    return event;
  }
  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return null;
  if (url.pathname.startsWith("/telegram-services/order/")) {
    url.pathname = "/telegram-services/order/[id]";
    url.search = "";
  }
  return { ...event, url: url.toString() };
}

export function VercelAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
