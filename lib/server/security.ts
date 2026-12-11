import { NextResponse } from "next/server";
import { PaymentErrorCode } from "@/lib/payments/enums";

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 2_000;

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAfterSeconds: number;
}

/**
 * Fixed-window in-memory rate limiter keyed by route + client IP.
 */
export function checkRateLimit(
  scope: string,
  ip: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  pruneExpiredBuckets(now);

  const key = `${scope}:${ip}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  const resetAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed: existing.count <= limit,
    remaining,
    resetAfterSeconds,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
} as const;

export function jsonOk<T>(
  data: T,
  status = 200,
  headers?: Record<string, string>,
): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { ...NO_STORE_HEADERS, ...headers },
  });
}

export function jsonError(
  status: number,
  code: PaymentErrorCode,
  message: string,
  extra?: { field?: string; headers?: Record<string, string> },
): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(extra?.field ? { field: extra.field } : {}),
      },
    },
    {
      status,
      headers: { ...NO_STORE_HEADERS, ...extra?.headers },
    },
  );
}

const DEFAULT_MAX_BODY_BYTES = 16 * 1024;

export async function parseJsonBody(
  request: Request,
  maxBytes = DEFAULT_MAX_BODY_BYTES,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const length = Number(contentLengthHeader);
    if (Number.isFinite(length) && length > maxBytes) {
      return {
        ok: false,
        response: jsonError(413, PaymentErrorCode.PAYLOAD_TOO_LARGE, "Request payload is too large."),
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: jsonError(400, PaymentErrorCode.INVALID_JSON, "Unable to read request body."),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      response: jsonError(413, PaymentErrorCode.PAYLOAD_TOO_LARGE, "Request payload is too large."),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return {
      ok: false,
      response: jsonError(400, PaymentErrorCode.INVALID_JSON, "Malformed JSON payload."),
    };
  }
}
