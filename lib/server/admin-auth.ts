/**
 * Sign-in for the team's orders page (/admin/orders). Server only.
 *
 * Set ORDERS_ADMIN_PASSWORD (at least 12 characters) in .env and in
 * Vercel → Settings → Environment Variables. Everyone on the team uses this
 * one password. Changing it signs everyone out.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "kl_admin";
const SESSION_DAYS = 7;
export const MIN_PASSWORD_LENGTH = 12;

function adminPassword(): string {
  return process.env.ORDERS_ADMIN_PASSWORD ?? "";
}

export function isAdminConfigured(): boolean {
  return adminPassword().length >= MIN_PASSWORD_LENGTH;
}

function sha256(s: string): Buffer {
  return createHash("sha256").update(s, "utf8").digest();
}

export function checkPassword(attempt: string): boolean {
  if (!isAdminConfigured()) return false;
  return timingSafeEqual(sha256(attempt), sha256(adminPassword()));
}

function sign(expires: number): string {
  const key = sha256(`karmalabs-admin-session:${adminPassword()}`);
  return createHmac("sha256", key).update(String(expires)).digest("base64url");
}

/** A new session value for the admin cookie, and how long it lasts in seconds. */
export function newSession(): { value: string; maxAge: number } {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const expires = Date.now() + maxAge * 1000;
  return { value: `${expires}.${sign(expires)}`, maxAge };
}

export function isValidSession(value: string | undefined): boolean {
  if (!value || !isAdminConfigured()) return false;
  const [exp, sig] = value.split(".");
  const expires = Number(exp);
  if (!Number.isFinite(expires) || expires < Date.now() || !sig) return false;
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
