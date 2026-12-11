import { NextResponse, type NextRequest } from "next/server";
import { PaymentErrorCode } from "@/lib/payments/enums";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const MAX_API_BODY_BYTES = 16 * 1024;

function applyApiSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

function reject(status: number, code: PaymentErrorCode, message: string): NextResponse {
  return applyApiSecurityHeaders(
    NextResponse.json({ ok: false, error: { code, message } }, { status }),
  );
}

function getAllowedOrigins(request: NextRequest): Set<string> {
  const allowed = new Set<string>([request.nextUrl.origin]);
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost) {
    allowed.add(`${forwardedProto}://${forwardedHost}`);
    allowed.add(`https://${forwardedHost}`);
    allowed.add(`http://${forwardedHost}`);
  }
  const host = request.headers.get("host")?.trim();
  if (host) {
    allowed.add(`${request.nextUrl.protocol}//${host}`);
  }
  return allowed;
}

function isAllowedOrigin(request: NextRequest): boolean {
  const allowed = getAllowedOrigins(request);
  const origin = request.headers.get("origin");
  if (origin) {
    return allowed.has(origin);
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return true;
}

export function proxy(request: NextRequest) {
  if (MUTATING_METHODS.has(request.method)) {
    if (!isAllowedOrigin(request)) {
      return reject(403, PaymentErrorCode.FORBIDDEN_ORIGIN, "Cross-origin requests are not allowed.");
    }

    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("application/json")) {
      return reject(
        415,
        PaymentErrorCode.UNSUPPORTED_MEDIA_TYPE,
        "Content-Type must be application/json.",
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_API_BODY_BYTES) {
      return reject(413, PaymentErrorCode.PAYLOAD_TOO_LARGE, "Request payload is too large.");
    }
  }

  return applyApiSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/api/:path*"],
};
