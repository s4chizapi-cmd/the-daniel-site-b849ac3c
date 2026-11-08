import { createHmac, timingSafeEqual } from "node:crypto";
import { verifiedPayment, type ExpectedPayment, type PaymentProvider } from "./payment-verification";
import { loadGateway, gatewayConfigured } from "./gateway-settings.server";
import { zapRequestInit } from "./zapupi-api.server";

export class PaymentProviderError extends Error {}

export async function credentials(provider: PaymentProvider, requireEnabled = false) {
  const settings = await loadGateway(provider);
  if (!gatewayConfigured(provider, settings.keys) || (requireEnabled && !settings.enabled)) throw new Error("This payment method is unavailable");
  return { merchant: settings.keys.merchant ?? "", zapKey: settings.keys.zapKey ?? "", mode: settings.keys.mode === "test" ? "test" as const : "live" as const };
}

export async function providerRequest(provider: PaymentProvider, path: string, body?: Record<string, string | number | boolean>) {
  const keys = await credentials(provider);
  const oxapay = provider === "oxapay";
  const response = await fetch(`${oxapay ? "https://api.oxapay.com/v1/payment" : "https://pay.zapupi.com/api"}${path}`, {
    ...(oxapay ? {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", merchant_api_key: keys.merchant },
      body: body ? JSON.stringify(body) : undefined,
    } : zapRequestInit(keys.zapKey, body ?? {})),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Payment provider is temporarily unavailable");
  const result: unknown = await response.json();
  if (!oxapay && result && typeof result === "object" && "status" in result && result.status !== "success") {
    const message = "message" in result && typeof result.message === "string" ? result.message : "";
    const category = /key|auth|credential|api detail/i.test(message) ? "authentication"
      : /activat|suspend|block/i.test(message) ? "account_disabled"
      : /upi|gateway|merchant|cashier|connect|setup/i.test(message) ? "gateway_setup"
      : /amount/i.test(message) ? "amount"
      : /balance/i.test(message) ? "balance" : "provider_rejected";
    console.error("UPI request rejected", { category, providerMessage: message.slice(0, 200) });
    throw new PaymentProviderError(category === "authentication"
      ? "UPI authentication was rejected. The site owner needs to check the saved Zap Key."
      : category === "account_disabled" || category === "gateway_setup"
        ? "UPI is not ready to accept payments. The site owner needs to check the payment account setup."
        : category === "balance"
          ? "UPI payments are temporarily unavailable. Please try again later or pay with Crypto."
          : "The UPI service rejected this request. Please contact the site owner to check the payment account setup.");
  }
  return result;
}

export async function reconcilePayment(payment: ExpectedPayment & { course_id: string; unlocked: boolean }, authoritativeResponse?: unknown) {
  if (payment.unlocked) return { unlocked: true, course_id: payment.course_id, status: "success" };
  const provider = payment.provider;
  if (provider !== "zapupi" && provider !== "oxapay") throw new Error("Unknown payment provider");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const storedSuccess = async () => {
    const { data, error } = await supabaseAdmin.from("course_payments")
      .select("unlocked,course_id").eq("order_id", payment.order_id).maybeSingle();
    if (error) throw new Error("Could not read payment confirmation");
    return data?.unlocked === true
      ? { unlocked: true, course_id: data.course_id, status: "success" }
      : null;
  };
  try {
  if (provider === "oxapay" && !payment.provider_payment_id) return { unlocked: false, course_id: payment.course_id, status: "pending" };
  const response = authoritativeResponse ?? await providerRequest(provider, provider === "oxapay" ? `/${encodeURIComponent(payment.provider_payment_id ?? "")}` : "/order-status", provider === "zapupi" ? { order_id: payment.order_id } : undefined);
  const verified = verifiedPayment(payment, response);
  if (verified.test) return { unlocked: false, course_id: payment.course_id, status: "test" };
  if (verified.paid) {
    const { data, error } = await supabaseAdmin.rpc("unlock_verified_course_payment", {
      p_order_id: payment.order_id, p_provider: provider, p_verified: verified.proof,
    });
    if (error || !data || typeof data !== "object" || Array.isArray(data) || data.unlocked !== true) throw new Error("Payment confirmed; course access is still being updated. Please check again.");
    return { unlocked: true, course_id: payment.course_id, status: "success" };
  }
  const { error } = await supabaseAdmin.from("course_payments").update({ status: verified.status }).eq("order_id", payment.order_id).eq("unlocked", false);
  if (error) throw new Error("Could not update payment status");
  // A webhook may have atomically unlocked this order during the provider request.
  const confirmed = await storedSuccess();
  if (confirmed) return confirmed;
  return { unlocked: false, course_id: payment.course_id, status: verified.status };
  } catch (error) {
    // A provider outage cannot undo an authoritative, persisted payment success.
    const confirmed = await storedSuccess();
    if (confirmed) return confirmed;
    throw error;
  }
}

export function validOxaPaySignature(raw: string, signature: string | null, key: string) {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", key).update(raw).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
