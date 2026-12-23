/**
 * Email links that work without a desktop email app.
 *
 * A mailto: link only opens something if the visitor's computer has a
 * default email app. Many people use Gmail in the browser and have none, so
 * the click does nothing. Gmail's compose link opens in a browser tab
 * instead; keep mailto: as the option for everyone else.
 */

export function gmailComposeUrl(to: string, subject = "", body = ""): string {
  const q = (v: string) => encodeURIComponent(v);
  const parts = [`view=cm`, `fs=1`, `to=${q(to)}`];
  if (subject) parts.push(`su=${q(subject)}`);
  if (body) parts.push(`body=${q(body)}`);
  return `https://mail.google.com/mail/?${parts.join("&")}`;
}

export function mailtoUrl(to: string, subject = "", body = ""): string {
  const parts = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean);
  return `mailto:${to}${parts.length ? `?${parts.join("&")}` : ""}`;
}
