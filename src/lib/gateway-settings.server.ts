import { decryptGatewayCredentials } from "./gateway-crypto.server";
import type { PaymentProvider } from "./payment-verification";

// UPI: the owner manages the Zap Key as a backend secret, so a set secret always wins over admin-saved keys.
// Crypto: a saved empty key is a removal tombstone, not permission to restore an environment key.
export function resolveGatewayKeys(provider: PaymentProvider, saved: Record<string, string> | null, fallback: string): Record<string, string> {
  if (provider === "zapupi") return {
    zapKey: fallback ? fallback : saved?.zapKey ?? "",
    mode: saved?.mode === "test" ? "test" : "live",
  };
  return { merchant: fallback ? fallback : saved?.merchant ?? "" };
}

export async function loadGateway(provider: PaymentProvider) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("payment_gateway_credentials").select("encrypted_credentials,enabled").eq("provider", provider).maybeSingle();
  if (error) throw new Error("Payment settings unavailable");
  const saved = data ? decryptGatewayCredentials(provider, data.encrypted_credentials) : null;
  const fallback = (provider === "zapupi" ? process.env['ZAPUPI_ZAP_KEY'] : process.env['OXAPAY_MERCHANT_API_KEY']) ?? "";
  return { enabled: data?.enabled ?? true, stored: Boolean(data), keys: resolveGatewayKeys(provider, saved, fallback) };
}
export function gatewayConfigured(provider: PaymentProvider, keys: Record<string, string>) {
  return provider === "oxapay" ? Boolean(keys.merchant) : Boolean(keys.zapKey);
}
export async function gatewayAvailability() {
  const [upi, crypto] = await Promise.all([loadGateway("zapupi"), loadGateway("oxapay")]);
  return { zapupi: upi.enabled && gatewayConfigured("zapupi", upi.keys), oxapay: crypto.enabled && gatewayConfigured("oxapay", crypto.keys) };
}
