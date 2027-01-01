import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Container } from "@/components/ui/container";
import { AdminLogin } from "@/components/admin/admin-login";
import { OrdersAdmin } from "@/components/admin/orders-admin";
import { ADMIN_COOKIE, isAdminConfigured, isValidSession, MIN_PASSWORD_LENGTH } from "@/lib/server/admin-auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { countByStatus, listOrders, type TelegramOrder } from "@/lib/server/telegram-orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders (team)",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-10 max-w-xl rounded-[20px] border-2 border-ink bg-cream p-7 shadow-nb-lg">
      <h1 className="text-h3">{title}</h1>
      <div className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";

  let body: React.ReactNode;
  if (!isAdminConfigured()) {
    body = (
      <Notice title="The orders page isn't set up yet">
        <p>
          Add <code className="font-bold text-ink">ORDERS_ADMIN_PASSWORD</code> (at least {MIN_PASSWORD_LENGTH} characters) to the site&rsquo;s
          environment variables in Vercel and to <code className="font-bold text-ink">.env</code>, then redeploy.
        </p>
      </Notice>
    );
  } else if (!isValidSession((await cookies()).get(ADMIN_COOKIE)?.value)) {
    body = <AdminLogin />;
  } else if (!isDatabaseConfigured()) {
    body = (
      <Notice title="The orders database isn't connected">
        <p>
          Add a Postgres database in Vercel (Storage tab) and connect it to this project, or set <code className="font-bold text-ink">DATABASE_URL</code>.
          Until then, new orders only reach the team through the Telegram bot.
        </p>
      </Notice>
    );
  } else {
    let orders: TelegramOrder[] = [];
    let counts: Record<string, number> = {};
    let failed = false;
    try {
      [orders, counts] = await Promise.all([listOrders({ status, q }), countByStatus()]);
    } catch (err) {
      console.error("[admin:orders] load failed:", err instanceof Error ? err.message : err);
      failed = true;
    }
    body = failed ? (
      <Notice title="Couldn't load orders">
        <p>The database didn&rsquo;t answer. Refresh the page in a minute. If it keeps happening, check DATABASE_URL in Vercel.</p>
      </Notice>
    ) : (
      <OrdersAdmin orders={orders} counts={counts} status={status} q={q} />
    );
  }

  return (
    <div className="bg-paper">
      <Container className="max-w-[1100px] pb-24 pt-28 sm:pt-32">{body}</Container>
    </div>
  );
}
