import { createServerFn } from "@tanstack/react-start";
import { getRequestHost, getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ZAPUPI_BASE = "https://pay.zapupi.com";

function parseInr(price: string | number | null | undefined): number {
  if (price == null) return 0;
  if (typeof price === "number") return price;
  const cleaned = price.replace(/[^\d.]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function originFromRequest(): string {
  const proto = getRequestHeader("x-forwarded-proto") ?? "https";
  const host = getRequestHost();
  return `${proto}://${host}`;
}

async function zapupiCreateOrder(body: Record<string, unknown>) {
  const res = await fetch(`${ZAPUPI_BASE}/api/create-order`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { ok: res.ok, json };
}

async function zapupiOrderStatus(orderId: string, zapKey: string) {
  const res = await fetch(`${ZAPUPI_BASE}/api/order-status`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ zap_key: zapKey, order_id: orderId }),
  });
  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { ok: res.ok, json };
}

/** Create a ZapUPI checkout order for a course and return its payment URL. */
export const createCoursePaymentOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { course_id: string; customer_mobile?: string }) => {
    if (!input?.course_id || typeof input.course_id !== "string") {
      throw new Error("course_id is required");
    }
    return {
      course_id: input.course_id,
      customer_mobile: (input.customer_mobile ?? "").replace(/\D/g, "").slice(0, 10),
    };
  })
  .handler(async ({ data, context }) => {
    const zapKey = process.env.ZAPUPI_ZAP_KEY;
    if (!zapKey) throw new Error("Payment gateway not configured");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    // Already enrolled? Block duplicate purchase
    const { data: existing } = await supabaseAdmin
      .from("enrollments")
      .select("course_id")
      .eq("user_id", userId)
      .eq("course_id", data.course_id)
      .maybeSingle();
    if (existing) throw new Error("You already own this course");

    // Server-side amount lookup — never trust client
    const { data: course, error: courseErr } = await supabaseAdmin
      .from("courses")
      .select("id,title,price,is_active")
      .eq("id", data.course_id)
      .maybeSingle();
    if (courseErr || !course) throw new Error("Course not found");
    if (!course.is_active) throw new Error("Course is not available");
    const amount = parseInr(course.price as any);
    if (amount <= 0) throw new Error("Invalid course price");

    const orderId = `COURSE_${crypto.randomUUID().replace(/-/g, "")}`;
    const mobile = (data.customer_mobile && data.customer_mobile.length >= 10)
      ? data.customer_mobile
      : "9999999999";

    const origin = originFromRequest();
    const returnBase = `${origin}/payment/return?order_id=${orderId}`;

    // Pre-insert pending row so we have a record even if gateway fails
    const { error: insErr } = await supabaseAdmin.from("course_payments").insert({
      user_id: userId,
      course_id: course.id,
      order_id: orderId,
      amount_inr: amount,
      status: "pending",
      customer_mobile: mobile,
    });
    if (insErr) throw new Error(`Could not start payment: ${insErr.message}`);

    const { ok, json } = await zapupiCreateOrder({
      zap_key: zapKey,
      order_id: orderId,
      amount: amount.toFixed(2),
      customer_mobile: mobile,
      remark: `Course: ${course.title}`,
      webhook_url: `${origin}/api/public/zapupi-webhook`,
      success_url: `${returnBase}&status=success`,
      failed_url: `${returnBase}&status=failed`,
      timeout_url: `${returnBase}&status=timeout`,
      redirect_url: `${returnBase}&status=success`,
    });

    const paymentUrl: string | undefined = json?.payment_url || json?.data?.payment_url;
    if (!ok || (json?.status && json.status !== "success") || !paymentUrl) {
      await supabaseAdmin
        .from("course_payments")
        .update({ status: "failed", gateway_response: json })
        .eq("order_id", orderId);
      throw new Error(json?.message || "Could not create payment order");
    }

    await supabaseAdmin
      .from("course_payments")
      .update({ payment_url: paymentUrl, gateway_response: json })
      .eq("order_id", orderId);

    return { order_id: orderId, payment_url: paymentUrl };
  });

/** Verify an order via ZapUPI and unlock the course if paid. Safe fallback if webhook missed. */
export const syncCoursePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { order_id: string }) => {
    if (!input?.order_id) throw new Error("order_id is required");
    return { order_id: input.order_id };
  })
  .handler(async ({ data, context }) => {
    const zapKey = process.env.ZAPUPI_ZAP_KEY;
    if (!zapKey) throw new Error("Payment gateway not configured");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: payment, error: pErr } = await supabaseAdmin
      .from("course_payments")
      .select("user_id, course_id, unlocked, status")
      .eq("order_id", data.order_id)
      .maybeSingle();
    if (pErr || !payment) throw new Error("Order not found");
    if (payment.user_id !== context.userId) throw new Error("Not your order");

    if (payment.unlocked) {
      return { unlocked: true, course_id: payment.course_id, status: "success" as const };
    }

    const { json } = await zapupiOrderStatus(data.order_id, zapKey);
    const inner = json?.data ?? json ?? {};
    const gatewayStatus = String(inner?.status ?? json?.status ?? "").toLowerCase();

    if (gatewayStatus === "success" || gatewayStatus === "paid") {
      const { data: rpc, error: rpcErr } = await supabaseAdmin.rpc("unlock_course_zapupi", {
        p_order_id: data.order_id,
        p_txn_id: inner?.txn_id ?? null,
        p_utr: inner?.utr ?? null,
        p_gateway_response: json,
      });
      if (rpcErr) throw new Error(rpcErr.message);
      return { unlocked: true, course_id: payment.course_id, status: "success" as const, result: rpc };
    }

    // Update local status mirror for visibility
    if (gatewayStatus && gatewayStatus !== payment.status) {
      await supabaseAdmin
        .from("course_payments")
        .update({ status: gatewayStatus, gateway_response: json })
        .eq("order_id", data.order_id);
    }

    return { unlocked: false, course_id: payment.course_id, status: gatewayStatus || "pending" };
  });
