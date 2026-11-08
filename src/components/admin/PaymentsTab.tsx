import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { paymentAvailability } from "@/lib/zapupi.functions";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import GatewaySettings from "./GatewaySettings";

export default function PaymentsTab() {
  const availability = useServerFn(paymentAvailability);
  const payments = useQuery({
    queryKey: ["admin_gateway_payments"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in required");
      const { data: admin, error: roleError } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (roleError || !admin) throw new Error("Admin access required");
      const [gateways, rows] = await Promise.all([availability(), supabase.from("course_payments").select("id,order_id,provider,status,unlocked,amount_inr,currency,created_at,courses(title)").order("created_at", { ascending: false }).limit(100)]);
      if (rows.error) throw rows.error;
      return { gateways, rows: rows.data ?? [] };
    },
  });
  return <section>
    <div className="flex items-center justify-between gap-3 mb-6"><h2 className="font-display text-2xl text-foreground">Payments</h2><Button variant="outline" onClick={() => { void payments.refetch(); }} disabled={payments.isFetching}><RefreshCw className={payments.isFetching ? "animate-spin" : ""} />Refresh</Button></div>
    <GatewaySettings />
    <div className="flex flex-wrap gap-4 mb-6 text-sm text-muted-foreground"><span>UPI · {payments.data?.gateways.zapupi ? "Configured" : "Setup pending"}</span><span>Crypto · {payments.data?.gateways.oxapay ? "Configured" : "Setup pending"}</span></div>
    {payments.isPending && <p className="text-muted-foreground">Loading payments…</p>}
    {payments.error && <p role="alert" className="text-destructive">Could not load payments.</p>}
    <div className="space-y-3">{payments.data?.rows.map((payment) => <article key={payment.id} className="border border-border rounded-lg p-4 bg-card">
      <div className="flex flex-wrap justify-between gap-3"><h3 className="text-foreground font-semibold">{payment.courses?.title ?? "Course"}</h3><strong className="text-primary">₹{payment.amount_inr.toLocaleString("en-IN")}</strong></div>
      <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground"><span>{payment.provider === "oxapay" ? "Crypto" : "UPI"}</span><span>{payment.unlocked ? "Paid · Enrolled" : payment.status}</span><span>{new Date(payment.created_at).toLocaleString("en-IN")}</span></div>
      <p className="mt-2 break-all text-xs text-muted-foreground font-mono">{payment.order_id}</p>
    </article>)}</div>
    {payments.data?.rows.length === 0 && <p className="py-8 text-muted-foreground">No gateway payments yet.</p>}
  </section>;
}
