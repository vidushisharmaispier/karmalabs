/**
 * Payment domain enums shared between backend routes and future frontend integration.
 * Contains no secrets or server-only imports.
 */

export enum PaymentMethod {
  STRIPE = "stripe",
  PAYPAL = "paypal",
  CRYPTO_DIRECT = "crypto_direct",
  CRYPTOMUS = "cryptomus",
  UPI = "upi",
}

export enum PaymentCurrency {
  USD = "USD",
  INR = "INR",
}

export enum CryptoNetwork {
  TRON = "tron",
  BITCOIN = "bitcoin",
  ETHEREUM = "ethereum",
  SOLANA = "solana",
  BSC = "bsc",
  ARBITRUM = "arbitrum",
}

export enum InvoiceStatus {
  PENDING = "pending",
  PAID = "paid",
  CONFIRMING = "confirming",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
  FAILED = "failed",
}

export enum McpToolName {
  CREATE_INVOICE = "create_invoice",
  GET_INVOICE = "get_invoice",
  CONFIRM_PAYMENT = "confirm_payment",
  GET_EXCHANGE_RATE = "get_exchange_rate",
}

export enum PaymentErrorCode {
  INVALID_JSON = "INVALID_JSON",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  UNKNOWN_PLAN = "UNKNOWN_PLAN",
  RATE_LIMITED = "RATE_LIMITED",
  FORBIDDEN_ORIGIN = "FORBIDDEN_ORIGIN",
  UNSUPPORTED_MEDIA_TYPE = "UNSUPPORTED_MEDIA_TYPE",
  PAYLOAD_TOO_LARGE = "PAYLOAD_TOO_LARGE",
  NOT_FOUND = "NOT_FOUND",
  GATEWAY_UNAVAILABLE = "GATEWAY_UNAVAILABLE",
  GATEWAY_ERROR = "GATEWAY_ERROR",
  INTERNAL_ERROR = "INTERNAL_ERROR",
  UNAUTHORIZED = "UNAUTHORIZED",
}

export const PAYMENT_METHOD_VALUES = new Set<string>(Object.values(PaymentMethod));
export const CHECKOUT_PAYMENT_METHODS = [
  PaymentMethod.STRIPE,
  PaymentMethod.CRYPTOMUS,
] as const;
export const CHECKOUT_PAYMENT_METHOD_VALUES = new Set<string>(CHECKOUT_PAYMENT_METHODS);
export const PAYMENT_CURRENCY_VALUES = new Set<string>(Object.values(PaymentCurrency));
export const CRYPTO_NETWORK_VALUES = new Set<string>(Object.values(CryptoNetwork));

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && PAYMENT_METHOD_VALUES.has(value);
}

export function isCheckoutPaymentMethod(value: unknown): value is (typeof CHECKOUT_PAYMENT_METHODS)[number] {
  return typeof value === "string" && CHECKOUT_PAYMENT_METHOD_VALUES.has(value);
}

export function isPaymentCurrency(value: unknown): value is PaymentCurrency {
  return typeof value === "string" && PAYMENT_CURRENCY_VALUES.has(value);
}

export function isCryptoNetwork(value: unknown): value is CryptoNetwork {
  return typeof value === "string" && CRYPTO_NETWORK_VALUES.has(value);
}
