/**
 * Saving and reading Telegram Services orders in Postgres. Server only.
 */

import { randomInt } from "node:crypto";
import { TS_STATUSES, type TsStatusId } from "@/data/telegram-services";
import { ORDER_ID_ALPHABET, ORDER_ID_PATTERN, type TelegramOrderInput } from "@/lib/telegram-orders";
import { normalizeTelegram } from "@/lib/contact";
import { ensureSchema, getPool } from "@/lib/server/db";

export interface StatusStep {
  status: string;
  at: string;
}

export interface TelegramOrder {
  id: string;
  niche: string;
  nicheOther: string | null;
  service: string;
  status: TsStatusId;
  statusHistory: StatusStep[];
  customerName: string;
  telegram: string | null;
  email: string | null;
  details: Record<string, string>;
  teamNotes: string;
  createdAt: string;
  updatedAt: string;
}

/** What anyone with the order ID may see: no names, contacts or notes. */
export type PublicOrder = Pick<TelegramOrder, "id" | "niche" | "nicheOther" | "service" | "status" | "statusHistory" | "createdAt" | "updatedAt">;

interface OrderRow {
  id: string;
  niche: string;
  niche_other: string | null;
  service: string;
  status: string;
  status_history: StatusStep[] | null;
  customer_name: string;
  telegram: string | null;
  email: string | null;
  details: Record<string, string> | null;
  team_notes: string;
  created_at: Date;
  updated_at: Date;
}

export function isStatusId(v: string): v is TsStatusId {
  return TS_STATUSES.some((s) => s.id === v);
}

function toOrder(r: OrderRow): TelegramOrder {
  return {
    id: r.id,
    niche: r.niche,
    nicheOther: r.niche_other,
    service: r.service,
    status: isStatusId(r.status) ? r.status : "new",
    statusHistory: Array.isArray(r.status_history) ? r.status_history : [],
    customerName: r.customer_name,
    telegram: r.telegram,
    email: r.email,
    details: r.details ?? {},
    teamNotes: r.team_notes ?? "",
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
  };
}

export function newOrderId(): string {
  let code = "";
  for (let i = 0; i < 8; i++) code += ORDER_ID_ALPHABET[randomInt(ORDER_ID_ALPHABET.length)];
  return `TGS-${code}`;
}

/** The service-specific answers, kept together in one JSON column. */
export function orderDetails(input: TelegramOrderInput): Record<string, string> {
  const d: Record<string, string> = {};
  if (input.channelLink) d.channelLink = input.channelLink;
  if (input.channelTopic) d.channelTopic = input.channelTopic;
  if (input.promotes) d.promotes = input.promotes;
  if (input.botName) d.botName = input.botName;
  if (input.message) d.message = input.message;
  return d;
}

export async function createOrder(input: TelegramOrderInput): Promise<TelegramOrder> {
  await ensureSchema();
  const pool = getPool();
  const history = JSON.stringify([{ status: "new", at: new Date().toISOString() }]);
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = newOrderId();
    const res = await pool.query<OrderRow>(
      `INSERT INTO telegram_service_orders
         (id, niche, niche_other, service, status, status_history, customer_name, telegram, email, details)
       VALUES ($1, $2, $3, $4, 'new', $5::jsonb, $6, $7, $8, $9::jsonb)
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [
        id,
        input.niche,
        input.nicheOther || null,
        input.service,
        history,
        input.name,
        input.telegram ? normalizeTelegram(input.telegram) : null,
        input.email || null,
        JSON.stringify(orderDetails(input)),
      ],
    );
    if (res.rows[0]) return toOrder(res.rows[0]);
  }
  throw new Error("Could not create a unique order ID.");
}

export async function getOrder(id: string): Promise<TelegramOrder | null> {
  if (!ORDER_ID_PATTERN.test(id)) return null;
  await ensureSchema();
  const res = await getPool().query<OrderRow>("SELECT * FROM telegram_service_orders WHERE id = $1", [id]);
  return res.rows[0] ? toOrder(res.rows[0]) : null;
}

export function toPublicOrder(o: TelegramOrder): PublicOrder {
  return {
    id: o.id,
    niche: o.niche,
    nicheOther: o.nicheOther,
    service: o.service,
    status: o.status,
    statusHistory: o.statusHistory,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

export async function listOrders(opts: { status?: string; q?: string; limit?: number } = {}): Promise<TelegramOrder[]> {
  await ensureSchema();
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.status && isStatusId(opts.status)) {
    params.push(opts.status);
    where.push(`status = $${params.length}`);
  }
  const q = opts.q?.trim();
  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    const p = `$${params.length}`;
    where.push(
      `(id ILIKE ${p} OR customer_name ILIKE ${p} OR telegram ILIKE ${p} OR email ILIKE ${p} OR niche ILIKE ${p} OR niche_other ILIKE ${p} OR service ILIKE ${p} OR details::text ILIKE ${p})`,
    );
  }
  params.push(Math.min(500, Math.max(1, opts.limit ?? 200)));
  const sql = `SELECT * FROM telegram_service_orders ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
               ORDER BY created_at DESC LIMIT $${params.length}`;
  const res = await getPool().query<OrderRow>(sql, params);
  return res.rows.map(toOrder);
}

export async function countByStatus(): Promise<Record<string, number>> {
  await ensureSchema();
  const res = await getPool().query<{ status: string; n: string }>(
    "SELECT status, count(*)::text AS n FROM telegram_service_orders GROUP BY status",
  );
  const counts: Record<string, number> = {};
  res.rows.forEach((r) => (counts[r.status] = Number(r.n)));
  return counts;
}

/** Changes the status (adding it to the history) and/or the team's notes. */
export async function updateOrder(id: string, change: { status?: TsStatusId; teamNotes?: string }): Promise<TelegramOrder | null> {
  if (!ORDER_ID_PATTERN.test(id)) return null;
  await ensureSchema();
  const step = change.status ? JSON.stringify([{ status: change.status, at: new Date().toISOString() }]) : null;
  const res = await getPool().query<OrderRow>(
    `UPDATE telegram_service_orders SET
       status_history = CASE WHEN $2::text IS NOT NULL AND $2::text <> status THEN status_history || $3::jsonb ELSE status_history END,
       status         = COALESCE($2::text, status),
       team_notes     = COALESCE($4::text, team_notes),
       updated_at     = now()
     WHERE id = $1
     RETURNING *`,
    [id, change.status ?? null, step, change.teamNotes ?? null],
  );
  return res.rows[0] ? toOrder(res.rows[0]) : null;
}
