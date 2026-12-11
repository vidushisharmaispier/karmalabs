import {
  CryptoNetwork,
  McpToolName,
  PaymentCurrency,
  PaymentErrorCode,
  PaymentMethod,
} from "@/lib/payments/enums";

export class PaymentGatewayError extends Error {
  readonly status: number;
  readonly code: PaymentErrorCode;

  constructor(message: string, status = 502, code = PaymentErrorCode.GATEWAY_ERROR) {
    super(message);
    this.name = "PaymentGatewayError";
    this.status = status;
    this.code = code;
  }
}

interface McpConfig {
  url: string;
  apiKey: string;
}

function getMcpConfig(): McpConfig {
  const url = process.env.ISPIER_MCP_URL?.trim();
  const apiKey = process.env.ISPIER_API_KEY?.trim();

  if (!url || !apiKey) {
    throw new PaymentGatewayError(
      "Payment gateway is not configured on the server.",
      503,
      PaymentErrorCode.GATEWAY_UNAVAILABLE,
    );
  }

  return { url, apiKey };
}

interface JsonRpcResponse {
  jsonrpc?: string;
  id?: number | string;
  error?: { code?: number; message?: string };
  result?: {
    isError?: boolean;
    content?: Array<{ type?: string; text?: string }>;
  };
}

let rpcCounter = 0;

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;
const URL_RE = /https?:\/\/[^\s"'<>]+/i;

function tryParseJson(text: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    // Handle JSON embedded inside markdown/text (e.g. ```json ... ```)
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        const sliced = JSON.parse(text.slice(start, end + 1)) as unknown;
        return sliced && typeof sliced === "object" && !Array.isArray(sliced)
          ? (sliced as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callMcpTool<T extends Record<string, unknown>>(
  toolName: McpToolName,
  args: Record<string, unknown>,
  timeoutMs = 12_000,
): Promise<T> {
  const { url, apiKey } = getMcpConfig();
  rpcCounter = (rpcCounter + 1) % 1_000_000;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: rpcCounter,
        method: "tools/call",
        params: {
          name: toolName,
          arguments: args,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    throw new PaymentGatewayError(
      isTimeout ? "Payment gateway timed out. Please try again." : "Unable to reach payment gateway.",
      isTimeout ? 504 : 502,
      PaymentErrorCode.GATEWAY_UNAVAILABLE,
    );
  }

  if (!response.ok) {
    throw new PaymentGatewayError(
      "Payment gateway rejected the request.",
      response.status >= 500 ? 502 : 400,
      PaymentErrorCode.GATEWAY_ERROR,
    );
  }

  let payload: JsonRpcResponse;
  try {
    payload = (await response.json()) as JsonRpcResponse;
  } catch {
    throw new PaymentGatewayError("Invalid response from payment gateway.", 502, PaymentErrorCode.GATEWAY_ERROR);
  }

  if (payload.error) {
    throw new PaymentGatewayError(
      payload.error.message || "Payment gateway returned an error.",
      502,
      PaymentErrorCode.GATEWAY_ERROR,
    );
  }

  const text = payload.result?.content?.find((c) => typeof c.text === "string")?.text;
  if (!text) {
    throw new PaymentGatewayError("Empty response from payment gateway.", 502, PaymentErrorCode.GATEWAY_ERROR);
  }

  const parsed = tryParseJson(text) as (T & { success?: boolean; error?: string; message?: string }) | null;
  if (!parsed) {
    if (payload.result?.isError) {
      throw new PaymentGatewayError(text, 400, PaymentErrorCode.GATEWAY_ERROR);
    }
    // Fallback for plain-text create_invoice responses containing a payment URL & UUID
    const urlMatch = text.match(URL_RE)?.[0];
    const idMatch = text.match(UUID_RE)?.[0];
    if (urlMatch && idMatch) {
      return { id: idMatch, payment_link: urlMatch, raw_text: text } as unknown as T;
    }
    throw new PaymentGatewayError("Unexpected payload from payment gateway.", 502, PaymentErrorCode.GATEWAY_ERROR);
  }

  if (payload.result?.isError || parsed.success === false) {
    throw new PaymentGatewayError(
      parsed.error || parsed.message || "Payment request failed.",
      400,
      PaymentErrorCode.GATEWAY_ERROR,
    );
  }

  return parsed;
}

export interface CreateInvoiceInput {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  amount: number;
  currency: PaymentCurrency;
  paymentMethod: PaymentMethod;
  description: string;
  cryptoNetwork?: CryptoNetwork;
}

export interface PublicInvoice {
  id: string;
  paymentUrl: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  expiresAt?: string;
}

export async function createInvoice(input: CreateInvoiceInput): Promise<PublicInvoice> {
  const args: Record<string, unknown> = {
    customer_name: input.customerName,
    amount: input.amount,
    currency: input.currency,
    payment_method: input.paymentMethod,
    description: input.description,
  };

  if (input.customerEmail) args.customer_email = input.customerEmail;
  if (input.customerPhone) args.customer_phone = input.customerPhone;

  const raw = await callMcpTool<Record<string, unknown>>(McpToolName.CREATE_INVOICE, args);
  const invoice = (raw.invoice && typeof raw.invoice === "object" ? raw.invoice : raw) as Record<string, unknown>;

  const id = String(invoice.id ?? raw.invoice_id ?? "");
  const paymentUrl = String(
    invoice.payment_link ??
      invoice.payment_url ??
      invoice.paymentUrl ??
      raw.payment_link ??
      raw.payment_url ??
      raw.paymentUrl ??
      raw.url ??
      "",
  );

  if (!id || !paymentUrl) {
    throw new PaymentGatewayError(
      "Payment gateway did not return an invoice link.",
      502,
      PaymentErrorCode.GATEWAY_ERROR,
    );
  }

  return {
    id,
    paymentUrl,
    amount: Number(invoice.amount ?? input.amount),
    currency: String(invoice.currency ?? input.currency),
    paymentMethod: String(invoice.payment_method ?? invoice.paymentMethod ?? input.paymentMethod),
    status: String(invoice.status ?? "pending"),
    ...(invoice.expires_at ? { expiresAt: String(invoice.expires_at) } : {}),
  };
}

export interface PublicInvoiceStatus {
  id: string;
  status: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentUrl?: string;
  expiresAt?: string;
}

export interface ServerInvoiceDetails {
  publicStatus: PublicInvoiceStatus;
  customerName?: string;
  customerEmail?: string;
  description?: string;
  paidAt?: string;
}

/**
 * Fetches full invoice details for server-side verification & email generation.
 */
export async function getInvoiceDetails(invoiceId: string): Promise<ServerInvoiceDetails> {
  const raw = await callMcpTool<Record<string, unknown>>(McpToolName.GET_INVOICE, {
    invoice_id: invoiceId,
  });
  const invoice = (raw.invoice && typeof raw.invoice === "object" ? raw.invoice : raw) as Record<string, unknown>;

  const id = String(invoice.id ?? invoiceId);
  const paymentUrl = invoice.payment_link ?? invoice.payment_url ?? invoice.paymentUrl;

  return {
    publicStatus: {
      id,
      status: String(invoice.status ?? "unknown"),
      amount: Number(invoice.amount ?? 0),
      currency: String(invoice.currency ?? PaymentCurrency.USD),
      paymentMethod: String(invoice.payment_method ?? invoice.paymentMethod ?? ""),
      ...(typeof paymentUrl === "string" && paymentUrl ? { paymentUrl } : {}),
      ...(invoice.expires_at ? { expiresAt: String(invoice.expires_at) } : {}),
    },
    ...(typeof invoice.customer_name === "string" ? { customerName: invoice.customer_name } : {}),
    ...(typeof invoice.customer_email === "string" ? { customerEmail: invoice.customer_email } : {}),
    ...(typeof invoice.description === "string" ? { description: invoice.description } : {}),
    ...(typeof invoice.paid_at === "string" ? { paidAt: invoice.paid_at } : {}),
  };
}

/**
 * Fetches an invoice and returns only safe public fields (strips PII/admin metadata).
 */
export async function getInvoice(invoiceId: string): Promise<PublicInvoiceStatus> {
  const details = await getInvoiceDetails(invoiceId);
  return details.publicStatus;
}

export async function confirmPayment(invoiceId: string, reference: string): Promise<{ status: string; message?: string }> {
  const raw = await callMcpTool<Record<string, unknown>>(McpToolName.CONFIRM_PAYMENT, {
    invoice_id: invoiceId,
    reference,
  });

  return {
    status: String(raw.status ?? "confirming"),
    ...(typeof raw.message === "string" ? { message: raw.message } : {}),
  };
}

export interface ExchangeRate {
  rate: number;
  liveRate: number;
  source: string;
  formatted: string;
}

const EXCHANGE_RATE_TTL_MS = 60_000;
let cachedRate: { value: ExchangeRate; expiresAt: number } | null = null;

export async function getExchangeRate(): Promise<ExchangeRate> {
  const now = Date.now();
  if (cachedRate && cachedRate.expiresAt > now) {
    return cachedRate.value;
  }

  const raw = await callMcpTool<{
    rate?: number;
    liveRate?: number;
    source?: string;
    formatted?: string;
  }>(McpToolName.GET_EXCHANGE_RATE, {}, 8_000);

  const rate = Number(raw.rate ?? 0);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new PaymentGatewayError("Invalid exchange rate received.", 502, PaymentErrorCode.GATEWAY_ERROR);
  }

  const value: ExchangeRate = {
    rate,
    liveRate: Number(raw.liveRate ?? rate),
    source: String(raw.source ?? "platform"),
    formatted: String(raw.formatted ?? `1 USD = ₹${rate} INR`),
  };

  cachedRate = { value, expiresAt: now + EXCHANGE_RATE_TTL_MS };
  return value;
}
