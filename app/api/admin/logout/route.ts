import { ADMIN_COOKIE, sessionCookieOptions } from "@/lib/server/admin-auth";
import { jsonOk } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/** Signs the team member out of /admin/orders. */
export async function POST() {
  const res = jsonOk({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", sessionCookieOptions(0));
  return res;
}
