import { createFileRoute } from "@tanstack/react-router";

const ZAPUPI_BASE = "https://pay.zapupi.com";

/**
 * ZapUPI webhook — public endpoint, no signature header to verify.
 * We DO NOT trust the webhook body; we re-verify by calling order-status
 * server-side before unlocking the course.
 */
export const Route = createFileRoute("/api/public/zapupi-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const zapKey = process.env.ZAPUPI_ZAP_KEY;
        if (!zapKey) {
          console.error("[zapupi-webhook] ZAPUPI_ZAP_KEY missing");
          return new Response("ok"); // never fail the gateway
        }

        let body: any = null;
        try {
          const text = await request.text();
          body = text ? JSON.parse(text) : {};
        } catch {
          body = {};
        }

        const orderId: string | undefined =
          body?.order_id ?? body?.data?.order_id ?? body?.orderId;

        if (!orderId) {
          console.warn("[zapupi-webhook] no order_id in payload", body);
          return new Response("ok");
        }

        try {
          // Re-verify via official status API
          const statusRes = await fetch(`${ZAPUPI_BASE}/api/order-status`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ zap_key: zapKey, order_id: orderId }),
          });
          const statusJson: any = await statusRes.json().catch(() => ({}));
          const inner = statusJson?.data ?? statusJson ?? {};
          const gatewayStatus = String(
            inner?.status ?? statusJson?.status ?? "",
          ).toLowerCase();

          if (gatewayStatus === "success" || gatewayStatus === "paid") {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const { error } = await supabaseAdmin.rpc("unlock_course_zapupi", {
              p_order_id: orderId,
              p_txn_id: inner?.txn_id ?? null,
              p_utr: inner?.utr ?? null,
              p_gateway_response: statusJson,
            });
            if (error) console.error("[zapupi-webhook] unlock error", error);
            else console.log("[zapupi-webhook] unlocked", orderId);
          } else {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            await supabaseAdmin
              .from("course_payments")
              .update({
                status: gatewayStatus || "pending",
                gateway_response: statusJson,
              })
              .eq("order_id", orderId);
            console.log("[zapupi-webhook] not paid", orderId, gatewayStatus);
          }
        } catch (e) {
          console.error("[zapupi-webhook] handler error", e);
        }

        // Always 200 to prevent retry storm
        return new Response("ok");
      },
    },
  },
});
