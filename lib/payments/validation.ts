import {
  CryptoNetwork,
  PaymentCurrency,
  PaymentMethod,
  isCheckoutPaymentMethod,
  isCryptoNetwork,
  isPaymentCurrency,
} from "./enums";

export interface BulkOrderInput {
  postsQty: number;
  commentsQty: number;
}

export interface CartItemInput {
  paymentKey: string;
  quantity: number;
}

export interface CheckoutPayload {
  paymentKey: string;
  serviceSlug?: string;
  items?: CartItemInput[];
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod: PaymentMethod;
  currency: PaymentCurrency;
  cryptoNetwork?: CryptoNetwork;
  bulkOrder?: BulkOrderInput;
}

export interface ConfirmPaymentPayload {
  invoiceId: string;
  reference: string;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; field?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d\s().-]{7,20}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PAYMENT_KEY_RE = /^[a-z0-9-]+\/[a-z0-9-]+(\+addon)?$/;
const REFERENCE_RE = /^[a-zA-Z0-9_-]{8,128}$/;

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value.trim());
}

export function validateCheckoutPayload(body: unknown): ValidationResult<CheckoutPayload> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const raw = body as Record<string, unknown>;
  const paymentKey = cleanString(raw.paymentKey);
  if (!PAYMENT_KEY_RE.test(paymentKey)) {
    return { ok: false, field: "paymentKey", message: "Invalid plan identifier." };
  }

  const customerName = cleanString(raw.customerName);
  if (customerName.length < 2 || customerName.length > 120) {
    return { ok: false, field: "customerName", message: "Customer name must be between 2 and 120 characters." };
  }

  const customerEmail = cleanString(raw.customerEmail);
  if (!customerEmail || !EMAIL_RE.test(customerEmail) || customerEmail.length > 254) {
    return { ok: false, field: "customerEmail", message: "Enter a valid email address for your invoice." };
  }

  const customerPhone = cleanString(raw.customerPhone);
  if (customerPhone && !PHONE_RE.test(customerPhone)) {
    return { ok: false, field: "customerPhone", message: "Invalid customer phone number." };
  }

  if (!isCheckoutPaymentMethod(raw.paymentMethod)) {
    return { ok: false, field: "paymentMethod", message: "Choose Cryptomus or Stripe." };
  }

  const currency = raw.currency === undefined ? PaymentCurrency.USD : raw.currency;
  if (!isPaymentCurrency(currency)) {
    return { ok: false, field: "currency", message: "Unsupported currency." };
  }

  let cryptoNetwork: CryptoNetwork | undefined;
  if (raw.cryptoNetwork !== undefined && raw.cryptoNetwork !== "") {
    if (!isCryptoNetwork(raw.cryptoNetwork)) {
      return { ok: false, field: "cryptoNetwork", message: "Unsupported crypto network." };
    }
    cryptoNetwork = raw.cryptoNetwork;
  }

  let bulkOrder: BulkOrderInput | undefined;
  if (paymentKey === "reddit-comments-replies/bulk") {
    if (!raw.bulkOrder || typeof raw.bulkOrder !== "object" || Array.isArray(raw.bulkOrder)) {
      return { ok: false, field: "bulkOrder", message: "Specify quantities for your bulk order." };
    }
    const b = raw.bulkOrder as Record<string, unknown>;
    const postsQty = Number(b.postsQty ?? 0);
    const commentsQty = Number(b.commentsQty ?? 0);
    if (
      !Number.isInteger(postsQty) ||
      !Number.isInteger(commentsQty) ||
      postsQty < 0 ||
      commentsQty < 0
    ) {
      return { ok: false, field: "bulkOrder", message: "Quantities must be whole numbers." };
    }
    const totalQty = postsQty + commentsQty;
    if (totalQty < 10) {
      return { ok: false, field: "bulkOrder", message: "Minimum bulk order is 10 total units." };
    }
    if (totalQty > 1000) {
      return { ok: false, field: "bulkOrder", message: "Maximum bulk order per invoice is 1,000 units." };
    }
    bulkOrder = { postsQty, commentsQty };
  }

  let items: CartItemInput[] | undefined;
  let serviceSlug: string | undefined;
  if (raw.items !== undefined) {
    if (!Array.isArray(raw.items) || raw.items.length === 0 || raw.items.length > 20) {
      return { ok: false, field: "items", message: "Add at least one plan to your order." };
    }
    const parsedItems: CartItemInput[] = [];
    for (const entry of raw.items) {
      if (!entry || typeof entry !== "object") {
        return { ok: false, field: "items", message: "Invalid cart item." };
      }
      const itemObj = entry as Record<string, unknown>;
      const itemKey = cleanString(itemObj.paymentKey);
      const qty = Number(itemObj.quantity ?? 0);
      if (!PAYMENT_KEY_RE.test(itemKey) || !Number.isInteger(qty) || qty < 1 || qty > 100) {
        return { ok: false, field: "items", message: "Invalid plan or quantity in cart." };
      }
      parsedItems.push({ paymentKey: itemKey, quantity: qty });
    }
    items = parsedItems;
    const rawSlug = cleanString(raw.serviceSlug);
    if (rawSlug) serviceSlug = rawSlug;
  }

  return {
    ok: true,
    data: {
      paymentKey,
      serviceSlug,
      items,
      customerName,
      customerEmail: customerEmail || undefined,
      customerPhone: customerPhone || undefined,
      paymentMethod: raw.paymentMethod,
      currency,
      cryptoNetwork,
      bulkOrder,
    },
  };
}

export function validateConfirmPayload(body: unknown): ValidationResult<ConfirmPaymentPayload> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const raw = body as Record<string, unknown>;
  const invoiceId = cleanString(raw.invoiceId);
  if (!isValidUuid(invoiceId)) {
    return { ok: false, field: "invoiceId", message: "Invalid invoice ID." };
  }

  const reference = cleanString(raw.reference);
  if (!REFERENCE_RE.test(reference)) {
    return {
      ok: false,
      field: "reference",
      message: "Enter a valid transaction hash or 12-digit UPI UTR reference.",
    };
  }

  return {
    ok: true,
    data: { invoiceId, reference },
  };
}
