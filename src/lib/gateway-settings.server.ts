import { decryptGatewayCredentials } from "./gateway-crypto.server";
import type { PaymentProvider } from "./payment-verification";

export async function loadGateway(provider: PaymentProvider) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("payment_gateway_credentials").select("encrypted_credentials,enabled").eq("provider", provider).maybeSingle();
  if (error) throw new Error("Payment settings unavailable");
  if (provider === "zapupi") {
    const settings = data ? decryptGatewayCredentials(provider, data.encrypted_credentials) : {};
    return { enabled: data?.enabled ?? true, stored: Boolean(data), keys: {
      zapKey: process.env['ZAPUPI_ZAP_KEY'] ?? "",
      mode: settings.mode === "test" ? "test" : "live",
    } };
  }
  if (data) return { enabled: data.enabled, stored: true, keys: decryptGatewayCredentials(provider, data.encrypted_credentials) };
  return { enabled: true, stored: false, keys: {
    merchant: process.env['OXAPAY_MERCHANT_API_KEY'] ?? "",
  } };
}
export function gatewayConfigured(provider: PaymentProvider, keys: Record<string, string>) {
  return provider === "oxapay" ? Boolean(keys.merchant) : Boolean(keys.zapKey);
}
export async function gatewayAvailability() {
  const [upi, crypto] = await Promise.all([loadGateway("zapupi"), loadGateway("oxapay")]);
  return { zapupi: upi.enabled && gatewayConfigured("zapupi", upi.keys), oxapay: crypto.enabled && gatewayConfigured("oxapay", crypto.keys) };
}
