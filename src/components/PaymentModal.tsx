import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { X, ShieldCheck, Smartphone, Bitcoin, Loader2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCoursePaymentOrder, paymentAvailability } from "@/lib/zapupi.functions";
import type { PaymentProvider } from "@/lib/payment-verification";

interface PaymentModalProps {
  isOpen: boolean; onClose: () => void;
  course: { id: string; title: string; price: string } | null;
}

const PaymentModal = ({ isOpen, onClose, course }: PaymentModalProps) => {
  const navigate = useNavigate();
  const createOrder = useServerFn(createCoursePaymentOrder);
  const availability = useServerFn(paymentAvailability);
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<PaymentProvider>("zapupi");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [available, setAvailable] = useState({ zapupi: false, oxapay: false });
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setChecking(true); setError("");
    void Promise.all([supabase.auth.getUser(), availability()]).then(([auth, gateways]) => {
      if (!active) return;
      setUser(auth.data.user); setAvailable(gateways);
      setProvider(gateways.zapupi ? "zapupi" : gateways.oxapay ? "oxapay" : "zapupi");
    }).catch(() => { if (active) setError("Could not load checkout. Please try again."); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [isOpen, availability]);
  const handlePay = async () => {
    if (!course || !user || busy) return;
    setBusy(true); setError("");
    try {
      const order = await createOrder({ data: { course_id: course.id, provider, ...(provider === "zapupi" ? { customer_mobile: mobile } : {}) } });
      sessionStorage.setItem("influenix_pending_order", order.order_id);
      window.location.assign(order.payment_url);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not start payment";
      setError(message); toast.error(message); setBusy(false);
    }
  };
  if (!isOpen || !course) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/90">
      <div className="absolute inset-0" onClick={() => { if (!busy) onClose(); }} />
      <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-lg border border-border bg-card p-6 sm:p-8 shadow-xl">
        <Button variant="ghost" size="icon" aria-label="Close checkout" onClick={onClose} disabled={busy} className="absolute right-3 top-3"><X /></Button>
        <p className="text-xs uppercase text-primary mb-3">Secure Checkout</p>
        <h2 id="checkout-title" className="font-display text-2xl text-foreground pr-8">Complete Payment</h2>
        <p className="text-sm text-muted-foreground mt-3 mb-6">{course.title}</p>
        <div className="flex justify-between border-y border-border py-4 mb-6"><span className="text-muted-foreground">Total</span><strong className="text-xl text-primary">{course.price}</strong></div>
        {checking ? <div className="flex items-center gap-2 py-6 text-muted-foreground"><Loader2 className="animate-spin size-4" />Loading checkout…</div> : !user ?
          <Button className="w-full" onClick={() => { onClose(); navigate("/auth"); }}>Sign in to pay</Button> : <div className="space-y-5">
            <div role="group" aria-label="Payment method" className="grid grid-cols-2 gap-3">
              <Button variant={provider === "zapupi" ? "default" : "outline"} aria-pressed={provider === "zapupi"} onClick={() => setProvider("zapupi")} disabled={busy} className="h-auto py-4 flex-col"><Smartphone />UPI · ZapUPI</Button>
              <Button variant={provider === "oxapay" ? "default" : "outline"} aria-pressed={provider === "oxapay"} onClick={() => setProvider("oxapay")} disabled={busy} className="h-auto py-4 flex-col"><Bitcoin />Crypto · OxaPay</Button>
            </div>
            {provider === "zapupi" && <div><label htmlFor="checkout-mobile" className="text-sm text-muted-foreground">Mobile number</label><input id="checkout-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mobile} disabled={busy} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="10-digit Indian mobile" className="mt-2 w-full rounded-md border border-input bg-background px-3 py-3 text-sm text-foreground" /></div>}
            {!available[provider] && <p role="status" className="text-sm text-muted-foreground">{provider === "zapupi" ? "UPI" : "Crypto"} payments are not available yet.</p>}
            <Button onClick={handlePay} disabled={busy || !available[provider] || (provider === "zapupi" && !/^[6-9]\d{9}$/.test(mobile))} className="w-full h-12">{busy ? <Loader2 className="animate-spin" /> : <ArrowUpRight />}{busy ? "Opening checkout…" : `Pay with ${provider === "zapupi" ? "UPI" : "Crypto"}`}</Button>
          </div>}
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground leading-relaxed"><ShieldCheck className="size-4 shrink-0 text-primary" />Course access activates after payment confirmation.</p>
      </section>
    </motion.div>
  );
};
export default PaymentModal;
