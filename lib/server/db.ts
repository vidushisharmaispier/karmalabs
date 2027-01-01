/**
 * Postgres connection for Telegram Services orders. Server only.
 *
 * Set DATABASE_URL in .env and in Vercel → Settings → Environment Variables.
 * Adding a Postgres database from Vercel's Storage tab (Neon) fills it in
 * for you. POSTGRES_URL is used when DATABASE_URL isn't set.
 *
 * SSL is on and certificates are checked for every host except localhost.
 * Add "?sslmode=disable" to the URL to turn SSL off, or set DATABASE_CA_CERT
 * to a CA certificate (PEM) for servers with their own, like DigitalOcean's.
 */

import { Pool, type PoolConfig } from "pg";

export function databaseUrl(): string {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
}

export function isDatabaseConfigured(): boolean {
  return databaseUrl() !== "";
}

function poolConfig(): PoolConfig {
  const url = new URL(databaseUrl());
  const sslmode = (url.searchParams.get("sslmode") || "").toLowerCase();
  // We set SSL ourselves below, so the driver doesn't apply its own reading of these.
  ["sslmode", "sslrootcert", "sslcert", "sslkey", "channel_binding"].forEach((p) => url.searchParams.delete(p));

  const local = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname);
  const ca = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n").trim();
  const ssl = sslmode === "disable" || (local && !ca && sslmode !== "require") ? false : { rejectUnauthorized: true, ...(ca ? { ca } : {}) };

  return {
    connectionString: url.toString(),
    ssl,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000,
    statement_timeout: 10_000,
  };
}

const globalForDb = globalThis as unknown as { __klPool?: Pool; __klSchema?: Promise<void> };

export function getPool(): Pool {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL is not set.");
  if (!globalForDb.__klPool) {
    globalForDb.__klPool = new Pool(poolConfig());
    globalForDb.__klPool.on("error", (err) => console.error("[db] idle client error:", err.message));
  }
  return globalForDb.__klPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS telegram_service_orders (
  id             TEXT PRIMARY KEY,
  niche          TEXT NOT NULL,
  niche_other    TEXT,
  service        TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'new',
  status_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  customer_name  TEXT NOT NULL,
  telegram       TEXT,
  email          TEXT,
  details        JSONB NOT NULL DEFAULT '{}'::jsonb,
  team_notes     TEXT NOT NULL DEFAULT '',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS telegram_service_orders_created_idx ON telegram_service_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS telegram_service_orders_status_idx ON telegram_service_orders (status);
`;

/** Creates the orders table the first time it's needed. Safe to call on every request. */
export function ensureSchema(): Promise<void> {
  if (!globalForDb.__klSchema) {
    globalForDb.__klSchema = getPool()
      .query(SCHEMA)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.__klSchema = undefined; // try again on the next request
        throw err;
      });
  }
  return globalForDb.__klSchema;
}
