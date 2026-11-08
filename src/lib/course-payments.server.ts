import { createHmac, timingSafeEqual } from "node:crypto";
import { verifiedPayment, type ExpectedPayment, type PaymentProvider } from "./payment-verification";

export function credentials(provider: PaymentProvider) {
  const merchant = process.env['OXAPAY_MERCHANT_API_KEY'];
  const token = process.env['ZAPUPI_TOKEN_KEY'];
  const secret = process.env['ZAPUPI_SECRET_KEY'];
  if (provider === "oxapay" && !merchant) throw new Error("OxaPay is not configured yet");
  if (provider === "zapupi" && (!token || !secret)) throw new Error("ZapUPI is not configured yet");
  return { merchant: merchant ?? "", token: token ?? "", secret: secret ?? "" };
}

export async function providerRequest(provider: PaymentProvider, path: string, body?: Record<string, string | number | boolean>) {
  const keys = credentials(provider);
  const oxapay = provider === "oxapay";
  const response = await fetch(`${oxapay ? "https://api.oxapay.com/v1/payment" : "https://api.zapupi.com/api"}${path}`, {
    method: body || !oxapay ? "POST" : "GET",
    headers: oxapay ? { "content-type": "application/json", merchant_api_key: keys.merchant } : { "content-type": "application/x-www-form-urlencoded" },
    body: body || !oxapay ? (oxapay ? JSON.stringify(body) : new URLSearchParams({ token_key: keys.token, secret_key: keys.secret, ...Object.fromEntries(Object.entries(body ?? {}).map(([key, value]) => [key, String(value)])) }).toString()) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Payment provider is temporarily unavailable");
  return response.json();
}

export async function reconcilePayment(payment: ExpectedPayment & { course_id: string; unlocked: boolean }) {
  if (payment.unlocked) return { unlocked: true, course_id: payment.course_id, status: "success" };
  const provider = payment.provider;
  if (provider !== "zapupi" && provider !== "oxapay") throw new Error("Unknown payment provider");
  if (provider === "oxapay" && !payment.provider_payment_id) return { unlocked: false, course_id: payment.course_id, status: "pending" };
  const response = await providerRequest(provider, provider === "oxapay" ? `/${encodeURIComponent(payment.provider_payment_id ?? "")}` : "/order-status", provider === "zapupi" ? { order_id: payment.order_id } : undefined);
  const verified = verifiedPayment(payment, response);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (verified.paid) {
    const { data, error } = await supabaseAdmin.rpc("unlock_verified_course_payment", {
      p_order_id: payment.order_id, p_provider: provider, p_verified: verified.proof,
    });
    if (error || !data || typeof data !== "object" || Array.isArray(data) || data.unlocked !== true) throw new Error("Payment confirmed; course access is still being updated. Please check again.");
    return { unlocked: true, course_id: payment.course_id, status: "success" };
  }
  const { error } = await supabaseAdmin.from("course_payments").update({ status: verified.status }).eq("order_id", payment.order_id).eq("unlocked", false);
  if (error) throw new Error("Could not update payment status");
  return { unlocked: false, course_id: payment.course_id, status: verified.status };
}

export function validOxaPaySignature(raw: string, signature: string | null, key: string) {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", key).update(raw).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
