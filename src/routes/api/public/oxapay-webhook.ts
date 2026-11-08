import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/public/oxapay-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const { credentials } = await import("@/lib/course-payments.server");
    let key: string;
    try { key = (await credentials("oxapay")).merchant; }
    catch { return new Response("Unavailable", { status: 503 }); }
    const raw = await request.text();
    if (raw.length > 16384) return new Response("Too large", { status: 413 });
    const { validOxaPaySignature, reconcilePayment } = await import("@/lib/course-payments.server");
    if (!validOxaPaySignature(raw, request.headers.get("hmac"), key)) return new Response("Invalid signature", { status: 401 });
    try {
      const parsed = z.object({ track_id: z.union([z.string().regex(/^\d{1,40}$/), z.number().int().positive()]) }).safeParse(JSON.parse(raw));
      if (!parsed.success) return new Response("Invalid payload", { status: 400 });
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: payment, error } = await supabaseAdmin.from("course_payments").select("order_id,course_id,provider,provider_payment_id,amount_inr,currency,unlocked").eq("provider", "oxapay").eq("provider_payment_id", String(parsed.data.track_id)).maybeSingle();
      if (error) throw error;
      if (!payment) return new Response("Unknown payment", { status: 503 });
      await reconcilePayment(payment);
      return new Response("ok");
    } catch { return new Response("Verification unavailable", { status: 503 }); }
  } } },
});
