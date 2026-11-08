import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { providerSchema } from "./payment-verification";

export const getGatewaySettings = createServerFn({ method: "GET" })
 .middleware([requireSupabaseAuth])
 .handler(async ({ context }) => {
   const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
   if (error || !admin) throw new Error("Admin access required");
   const { loadGateway, gatewayConfigured } = await import("./gateway-settings.server");
   const results = await Promise.all(["zapupi", "oxapay"].map(async (provider) => {
     if (provider !== "zapupi" && provider !== "oxapay") throw new Error("Invalid provider");
     const settings = await loadGateway(provider);
     return { provider: providerSchema.parse(provider), configured: gatewayConfigured(provider, settings.keys), enabled: settings.enabled && gatewayConfigured(provider, settings.keys), mode: settings.keys.mode === "test" ? "test" as const : "live" as const };
   }));
   return results;
 });

export const saveGatewaySettings = createServerFn({ method: "POST" })
 .middleware([requireSupabaseAuth])
 .inputValidator((input: unknown) => z.object({
   provider: providerSchema, enabled: z.boolean(),
   merchant: z.string().trim().max(4096).default(""),
   zapKey: z.string().trim().max(4096).default(""),
   removeKey: z.boolean().default(false),
   mode: z.enum(["test", "live"]).default("live"),
 }).parse(input))
 .handler(async ({ data, context }) => {
   const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
   if (error || !admin) throw new Error("Admin access required");
   const { loadGateway, gatewayConfigured } = await import("./gateway-settings.server");
   const current = await loadGateway(data.provider);
   const keys: Record<string, string> = data.provider === "oxapay"
     ? { merchant: data.removeKey ? "" : data.merchant || current.keys.merchant || "" }
     : { zapKey: data.removeKey ? "" : data.zapKey || current.keys.zapKey || "", mode: data.mode };
   const enabled = data.removeKey ? false : data.enabled;
   if (enabled && !gatewayConfigured(data.provider, keys)) throw new Error("Add the required keys before enabling payments");
   const { encryptGatewayCredentials } = await import("./gateway-crypto.server");
   const encrypted = encryptGatewayCredentials(data.provider, keys);
   const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
   const { error: saveError } = await supabaseAdmin.from("payment_gateway_credentials").upsert({ provider: data.provider, encrypted_credentials: encrypted, enabled, updated_by: context.userId, updated_at: new Date().toISOString() });
   if (saveError) throw new Error("Could not save secure payment settings");
   return { saved: true, configured: gatewayConfigured(data.provider, keys), enabled };
 });
