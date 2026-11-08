import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { orderIdSchema, verifiedPayment } from "@/lib/payment-verification";

export const Route = createFileRoute("/api/public/zapupi-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    // ZapUPI has no documented signature. Independently verify using merchant credentials before any privileged access.
    try {
      const raw = await request.text();
      if (raw.length > 16384) return new Response("Too large", { status: 413 });
      const body = request.headers.get("content-type")?.includes("application/json") ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw));
      const payload = z.object({ order_id: orderIdSchema }).safeParse(body);
      if (!payload.success) return new Response("Invalid order", { status: 400 });
      const { providerRequest, reconcilePayment } = await import("@/lib/course-payments.server");
      const response = await providerRequest("zapupi", "/order-status", { order_id: payload.data.order_id });
      const authoritative = z.object({ status: z.literal("success"), data: z.object({ order_id: orderIdSchema, amount: z.union([z.string(), z.number()]), status: z.string() }) }).parse(response);
      if (authoritative.data.order_id !== payload.data.order_id) return new Response("Invalid order", { status: 400 });
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: payment, error } = await supabaseAdmin.from("course_payments").select("order_id,course_id,provider,provider_payment_id,amount_inr,currency,unlocked").eq("order_id", payload.data.order_id).eq("provider", "zapupi").maybeSingle();
      if (error) throw error;
      if (!payment) return Response.json({ status: "ok" });
      // Validate amount and order binding even for repeat callbacks; reconcile is atomic and idempotent.
      verifiedPayment(payment, response);
      await reconcilePayment(payment, response);
      return Response.json({ status: "ok" });
    } catch { return new Response("Verification unavailable", { status: 503 }); }
  } } },
});
