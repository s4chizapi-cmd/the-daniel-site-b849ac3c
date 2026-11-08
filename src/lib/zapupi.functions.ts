import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { orderIdSchema, parseCoursePrice, providerSchema, secureCheckoutUrl } from "./payment-verification";

export const paymentAvailability = createServerFn({ method: "GET" }).handler(async () => {
  const { gatewayAvailability } = await import("./gateway-settings.server");
  return gatewayAvailability();
});

export const createCoursePaymentOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({
    course_id: z.string().uuid(), provider: providerSchema,
    customer_mobile: z.string().regex(/^[6-9]\d{9}$/).optional(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    const { credentials, providerRequest, PaymentProviderError } = await import("./course-payments.server");
    const keys = await credentials(data.provider, true);
    if (data.provider === "zapupi" && !data.customer_mobile) throw new Error("Enter a valid Indian mobile number");
    const { data: existing, error: enrollmentError } = await context.supabase.from("enrollments").select("id").eq("user_id", context.userId).eq("course_id", data.course_id).maybeSingle();
    if (enrollmentError) throw new Error("Could not check course access");
    if (existing) throw new Error("You already own this course");
    const { data: course, error } = await context.supabase.from("courses").select("id,title,price,is_active").eq("id", data.course_id).maybeSingle();
    if (error || !course || !course.is_active) throw new Error("Course is not available");
    const amount = parseCoursePrice(course.price);
    if (amount <= 0) throw new Error("This course needs a valid INR price");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const orderId = `COURSE_${crypto.randomUUID().replace(/-/g, "")}`;
    const origin = "https://influenix.site";
    const returnUrl = `${origin}/payment/return?order_id=${orderId}`;
    const { error: insertError } = await supabaseAdmin.from("course_payments").insert({
      user_id: context.userId, course_id: course.id, order_id: orderId,
      amount_inr: amount, currency: "INR", provider: data.provider,
      customer_mobile: data.customer_mobile ?? null,
    });
    if (insertError) throw new Error("Could not start payment");
    try {
      const response = await providerRequest(data.provider, data.provider === "oxapay" ? "/invoice" : "/create-order", data.provider === "oxapay" ? {
        amount, currency: "INR", order_id: orderId, lifetime: 60,
        callback_url: `${origin}/api/public/oxapay-webhook`, return_url: returnUrl,
        description: course.title, under_paid_coverage: 0,
      } : {
        amount, order_id: orderId, customer_mobile: data.customer_mobile ?? "",
        success_url: returnUrl, failed_url: returnUrl, timeout_url: returnUrl,
        webhook_url: `${origin}/api/public/zapupi-webhook`, remark: "Course Purchase",
      });
      const { verifiedZapCheckout } = await import("./zapupi-api.server");
      const upiOrder = data.provider === "zapupi" ? verifiedZapCheckout(response, orderId, keys.mode) : undefined;
      const envelope = z.object({ status: z.union([z.string(), z.number()]), payment_url: z.string().optional(), order_id: z.string().optional(), data: z.object({ payment_url: z.string(), track_id: z.union([z.string(), z.number()]) }).optional() }).parse(response);
      if (data.provider === "oxapay" ? envelope.status !== 200 || !envelope.data : envelope.status !== "success" || envelope.order_id !== orderId) throw new Error("Could not create payment order");
      const paymentUrl = secureCheckoutUrl(data.provider === "oxapay" ? envelope.data?.payment_url : envelope.payment_url, data.provider);
      const { error: updateError } = await supabaseAdmin.from("course_payments").update({
        payment_url: paymentUrl, provider_payment_id: envelope.data ? String(envelope.data.track_id) : upiOrder?.txn_id,
      }).eq("order_id", orderId);
      if (updateError) throw new Error("Could not save payment reference");
      return { order_id: orderId, payment_url: paymentUrl };
    } catch (error) {
      console.error("Course checkout failed", {
        provider: data.provider,
        reason: error instanceof z.ZodError ? "invalid_provider_response" : error instanceof Error ? error.message : "unknown",
        fields: error instanceof z.ZodError ? error.issues.map((issue) => issue.path.join(".")) : [],
      });
      await supabaseAdmin.from("course_payments").update({ status: "failed" }).eq("order_id", orderId).eq("unlocked", false);
      if (error instanceof PaymentProviderError) throw error;
      throw new Error("Could not start checkout. Please try again later.");
    }
  });

export const syncCoursePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ order_id: orderIdSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: payment, error } = await context.supabase.from("course_payments")
      .select("order_id,course_id,provider,provider_payment_id,amount_inr,currency,unlocked")
      .eq("order_id", data.order_id).eq("user_id", context.userId).maybeSingle();
    if (error || !payment) throw new Error("Order not found for your account");
    const { reconcilePayment } = await import("./course-payments.server");
    return reconcilePayment(payment);
  });
