import { z } from "zod";

export const providerSchema = z.enum(["zapupi", "oxapay"]);
export type PaymentProvider = z.infer<typeof providerSchema>;
export const orderIdSchema = z.string().regex(/^COURSE_[a-f0-9]{32}$/);
export interface ExpectedPayment {
  order_id: string;
  provider: string;
  provider_payment_id: string | null;
  amount_inr: number;
  currency: string;
}

export function parseCoursePrice(price: string | number | null): number {
  if (typeof price === "number") return Number.isFinite(price) && price > 0 ? price : 0;
  if (!price || !/^(?:₹\s*|INR\s*)?[\d,]+(?:\.\d{1,2})?$/i.test(price.trim())) return 0;
  const amount = Number(price.replace(/[₹,\s]|INR/gi, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

const infoSchema = z.object({
  order_id: z.string(),
  status: z.string(),
  amount: z.union([z.string(), z.number()]),
  currency: z.string().optional(),
  track_id: z.union([z.string(), z.number()]).optional(),
  txn_id: z.string().optional(),
  utr: z.string().optional(),
  environment: z.enum(["test", "cashier", "zappay"]).optional(),
  pay_amount: z.union([z.string(), z.number()]).optional(),
});

/** Only inner transaction status is payment evidence, never API-envelope success. */
export function verifiedPayment(expected: ExpectedPayment, response: unknown) {
  const envelope = z.object({ status: z.union([z.string(), z.number()]), data: z.unknown() }).parse(response);
  if (expected.provider === "zapupi" ? envelope.status !== "success" : envelope.status !== 200) {
    throw new Error("Payment provider could not verify this order");
  }
  const info = infoSchema.parse(envelope.data);
  const currency = expected.provider === "zapupi" ? "INR" : info.currency;
  if (info.order_id !== expected.order_id || Number(info.amount) !== Number(expected.amount_inr) || currency !== expected.currency ||
      (expected.provider === "oxapay" && String(info.track_id) !== expected.provider_payment_id)) {
    throw new Error("Payment details do not match this order");
  }
  const status = info.status.toLowerCase();
  const test = expected.provider === "zapupi" && (info.environment === "test" || info.txn_id?.toUpperCase().startsWith("DUMMY") === true);
  if (expected.provider === "zapupi" && !info.environment) throw new Error("Payment environment could not be verified");
  if (expected.provider === "zapupi" && expected.provider_payment_id && expected.provider_payment_id !== expected.order_id && info.txn_id !== expected.provider_payment_id) throw new Error("Payment reference does not match this order");
  if (expected.provider === "zapupi" && status === "success" && (Number(info.pay_amount) !== Number(expected.amount_inr) || !info.txn_id)) throw new Error("Actual payment amount could not be verified");
  const paid = expected.provider === "zapupi" ? status === "success" && !test : status === "paid";
  return {
    paid,
    test,
    status: paid ? "paid" : ["failed", "expired", "cancelled", "timeout"].includes(status) ? "failed" : "pending",
    proof: {
      status: paid ? "paid" : "pending", order_id: info.order_id,
      amount: Number(info.amount), currency,
      provider_payment_id: expected.provider_payment_id,
      txn_id: info.txn_id ?? null, utr: info.utr ?? null,
    },
  };
}

export function secureCheckoutUrl(value: unknown, provider: PaymentProvider) {
  if (typeof value !== "string") throw new Error("Invalid checkout link");
  const url = new URL(value);
  const hosts = provider === "oxapay" ? ["pay.oxapay.com"] : ["api.zapupi.com", "pay.zapupi.com"];
  if (url.protocol !== "https:" || !hosts.includes(url.hostname) || url.username || url.password) {
    throw new Error("Unsafe checkout link");
  }
  return url.href;
}
