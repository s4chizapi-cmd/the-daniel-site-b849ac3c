import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, Sparkles, Loader2 } from "lucide-react";
import { createCoursePaymentOrder } from "@/lib/zapupi.functions";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: { id: string; title: string; price: string } | null;
}

const PaymentModal = ({ isOpen, onClose, course }: PaymentModalProps) => {
  const navigate = useNavigate();
  const createOrder = useServerFn(createCoursePaymentOrder);
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setChecking(true);
    setLoading(false);
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please login to continue with payment");
        onClose();
        navigate("/auth");
        return;
      }
      setUser(user);
      setChecking(false);
    })();
  }, [isOpen]);

  const handlePay = async () => {
    if (!course) return;
    const clean = mobile.replace(/\D/g, "");
    if (clean.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    try {
      const res = await createOrder({ data: { course_id: course.id, customer_mobile: clean } });
      if (!res?.payment_url) throw new Error("No payment URL returned");
      window.location.href = res.payment_url;
    } catch (e: any) {
      toast.error(e?.message || "Could not start payment");
      setLoading(false);
    }
  };

  if (!isOpen || !course) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md"
      >
        <div className="absolute inset-0" onClick={loading ? undefined : onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md max-h-[92vh] overflow-y-auto border border-border bg-card p-6 sm:p-10 shadow-2xl rounded-2xl"
        >
          <div className="absolute top-0 left-0 w-full h-[1px] luxury-line opacity-40" />

          <button
            onClick={onClose}
            disabled={loading}
            className="absolute top-5 right-5 text-muted-foreground/60 hover:text-primary transition-colors disabled:opacity-30"
          >
            <X size={20} />
          </button>

          <div className="mb-8">
            <p className="text-[10px] font-bold tracking-[0.5em] uppercase text-primary mb-3">
              — Secure Checkout
            </p>
            <h3 className="font-display text-3xl text-foreground">Complete Payment</h3>
            <p className="text-[13px] text-muted-foreground/70 font-light mt-3">
              Pay <span className="text-primary font-bold">{course.price}</span> for{" "}
              <span className="text-foreground">{course.title}</span>. Course unlocks
              automatically after successful UPI payment.
            </p>
            <div className="luxury-line w-20 mt-5" />
          </div>

          <div className="flex items-center justify-between p-5 border border-border bg-foreground/[0.02] rounded-xl mb-6">
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
              Total
            </span>
            <span className="font-display text-3xl text-primary">{course.price}</span>
          </div>

          {checking ? (
            <div className="py-6 text-center text-[12px] text-muted-foreground tracking-widest uppercase">
              Loading secure checkout…
            </div>
          ) : user ? (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground text-sm tracking-wider focus:outline-none focus:border-primary"
                />
                <p className="mt-1.5 text-[10px] text-muted-foreground/70">
                  Required by UPI gateway. We do not store it for marketing.
                </p>
              </div>

              <button
                onClick={handlePay}
                disabled={loading || mobile.replace(/\D/g, "").length !== 10}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold tracking-[0.25em] uppercase shadow-xl disabled:opacity-50"
              >
                {loading ? (
                  <><Loader2 size={14} className="animate-spin" /> Redirecting…</>
                ) : (
                  <>Pay {course.price} via UPI</>
                )}
              </button>
            </div>
          ) : (
            <div className="p-6 border border-red-500/20 bg-red-500/5 text-center rounded-xl">
              <p className="text-[13px] text-red-400 font-medium mb-4">Authentication Required</p>
              <button
                onClick={() => { onClose(); navigate("/auth"); }}
                className="text-[11px] font-bold tracking-[0.2em] uppercase text-primary hover:underline"
              >
                Sign In →
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-foreground/[0.02] border border-border">
              <Sparkles size={14} className="text-primary mt-0.5 shrink-0" />
              <p className="text-[12px] text-muted-foreground leading-relaxed">
                Course auto-unlocks within seconds of successful payment — no manual
                verification needed.
              </p>
            </div>
            <div className="flex items-center gap-3 px-3 py-2 opacity-50">
              <ShieldCheck size={14} className="text-primary" />
              <span className="text-[9px] font-medium tracking-[0.25em] uppercase text-muted-foreground">
                Secured by ZapUPI
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PaymentModal;
