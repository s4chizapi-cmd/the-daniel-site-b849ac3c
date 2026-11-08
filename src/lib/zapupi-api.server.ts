import { z } from "zod";

export const upiModeSchema = z.enum(["test", "live"]);
export type UpiMode = z.infer<typeof upiModeSchema>;
export const zapEnvironmentSchema = z.enum(["test", "cashier", "zappay"]);

/** Official reference: https://zapupi.com/docs. No mode request parameter is documented. */
export function zapRequestInit(zapKey: string, body: Record<string, string | number | boolean>) {
  if (!zapKey) throw new Error("UPI Zap Key is not configured");
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, zap_key: zapKey }),
  };
}

export function zapTransactionMode(environment: unknown, txnId: unknown): UpiMode {
  const env = zapEnvironmentSchema.parse(environment);
  if (env === "test" || (typeof txnId === "string" && txnId.toUpperCase().startsWith("DUMMY"))) return "test";
  return "live";
}

/** Official docs: customer_mobile is optional, so checkout is created without any phone number. */
export function zapCheckoutPayload(input: { amount: number; orderId: string; returnUrl: string; webhookUrl: string }) {
  return {
    amount: input.amount,
    order_id: input.orderId,
    success_url: input.returnUrl,
    failed_url: input.returnUrl,
    timeout_url: input.returnUrl,
    webhook_url: input.webhookUrl,
    remark: "Course Purchase",
  };
}

export function verifiedZapCheckout(response: unknown, orderId: string, mode: UpiMode) {
  const result = z.object({
    status: z.literal("success"), order_id: z.string(), payment_url: z.string(),
    environment: zapEnvironmentSchema, txn_id: z.string().min(1).max(256),
  }).parse(response);
  if (result.order_id !== orderId || zapTransactionMode(result.environment, result.txn_id) !== mode) {
    throw new Error("UPI order does not match the selected payment mode");
  }
  return result;
}