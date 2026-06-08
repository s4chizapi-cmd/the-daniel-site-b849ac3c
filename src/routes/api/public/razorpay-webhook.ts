import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

const FEATURED_COURSE_ID = "00000000-0000-0000-0000-000000000001";

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!secret) {
          console.error("[razorpay-webhook] missing RAZORPAY_WEBHOOK_SECRET");
          return new Response("Server not configured", { status: 500 });
        }

        const signature = request.headers.get("x-razorpay-signature") ?? "";
        const body = await request.text();

        const expected = createHmac("sha256", secret).update(body).digest("hex");
        const sig = Buffer.from(signature);
        const exp = Buffer.from(expected);
        if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
          console.error("[razorpay-webhook] invalid signature");
          return new Response("Invalid signature", { status: 401 });
        }

        let payload: any;
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("Bad JSON", { status: 400 });
        }

        const event = payload?.event as string | undefined;
        if (event !== "payment.captured" && event !== "payment_link.paid") {
          return new Response("ok"); // acknowledge other events
        }

        // Extract customer email from the payload (varies by event type)
        const paymentEntity =
          payload?.payload?.payment?.entity ??
          payload?.payload?.payment_link?.entity ??
          {};
        const email: string | undefined =
          paymentEntity.email ??
          paymentEntity.customer_details?.email ??
          payload?.payload?.payment_link?.entity?.customer?.email;

        if (!email) {
          console.error("[razorpay-webhook] no email in payload", { event });
          return new Response("ok"); // 200 so Razorpay doesn't retry forever
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Find user by email
        const { data: usersList, error: listErr } =
          await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
        if (listErr) {
          console.error("[razorpay-webhook] listUsers error", listErr);
          return new Response("Internal error", { status: 500 });
        }
        const user = usersList.users.find(
          (u) => u.email?.toLowerCase() === email.toLowerCase(),
        );
        if (!user) {
          console.error("[razorpay-webhook] no matching user for email", email);
          return new Response("ok");
        }

        const { error: enrollErr } = await supabaseAdmin
          .from("enrollments")
          .upsert(
            { user_id: user.id, course_id: FEATURED_COURSE_ID },
            { onConflict: "user_id,course_id" },
          );
        if (enrollErr) {
          console.error("[razorpay-webhook] enroll error", enrollErr);
          return new Response("Internal error", { status: 500 });
        }

        console.log("[razorpay-webhook] enrolled", { email, userId: user.id });
        return new Response("ok");
      },
    },
  },
});
