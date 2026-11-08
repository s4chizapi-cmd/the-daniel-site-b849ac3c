import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";
import { syncCoursePayment } from "@/lib/zapupi.functions";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const MAX_CHECKS = 20;
const CHECK_INTERVAL_MS = 3000;

type Status = "verifying" | "success" | "failed" | "timeout" | "pending" | "test";

export const Route = createFileRoute("/payment/return")({
  validateSearch: (search: Record<string, unknown>) => ({
    // ZapUPI appends its own order_id to our return URL, so the same value can arrive twice.
    order_id: (() => {
      const raw = search.order_id;
      const ids = [...new Set((Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === "string" && v.length > 0))];
      return ids.length === 1 ? ids[0] : "";
    })(),
    status: (search.status as string) ?? "",
  }),
  head: () => ({ meta: [
    { title: "Payment Status | INFLUENIX" },
    { name: "description", content: "Check your INFLUENIX course payment status." },
    { property: "og:title", content: "Payment Status | INFLUENIX" },
    { property: "og:description", content: "Check your INFLUENIX course payment status." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: PaymentReturnPage,
  errorComponent: () => <ErrorView message="Something went wrong loading this page." />,
  notFoundComponent: () => <ErrorView message="Page not found." />,
});

function PaymentReturnPage() {
  const { order_id } = useSearch({ from: "/payment/return" });
  const navigate = useNavigate();
  const sync = useServerFn(syncCoursePayment);
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Status>("verifying");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    if (!order_id) {
      setState("failed");
      setMessage("Missing order reference.");
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let checks = 0;
    setState("verifying");

    const retry = () => {
      checks += 1;
      if (checks < MAX_CHECKS) {
        timer = setTimeout(() => { if (!cancelled) void verify(); }, CHECK_INTERVAL_MS);
        return;
      }
      // Final answer: no verified payment means no enrollment.
      if (!cancelled) {
        setState("failed");
        setMessage("Payment was not completed, so the course was not unlocked. If money was deducted, it will unlock automatically once your bank confirms — do not pay again.");
      }
    };

    const verify = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (!cancelled) { setState("pending"); setMessage("Sign in with the account used to purchase this course, then check again."); }
          return;
        }
        const res = await sync({ data: { order_id } });
        if (cancelled) return;
        if (res?.unlocked) {
          setState("success");
          setMessage("Payment confirmed. Course unlocked!");
          sessionStorage.removeItem("influenix_pending_order");
          // Cache refresh failures must not turn confirmed payment into failure.
          void queryClient.invalidateQueries({ predicate: (query) => query.queryKey.includes(user.id) }).catch(() => {});
          if (!cancelled) timer = setTimeout(() => { if (!cancelled) void navigate({ to: "/dashboard" }); }, 1800);
        } else if (res.status === "test") {
          setState("test");
          setMessage("Test payment verified. No course enrollment was granted.");
        } else if (res.status === "failed") {
          setState("failed");
          setMessage("Payment failed or was cancelled. The course was not unlocked. You can try the payment again.");
        } else {
          setState("pending");
          setMessage(`Confirming your payment with the bank... (${Math.min(checks + 1, MAX_CHECKS)}/${MAX_CHECKS})`);
          retry();
        }
      } catch {
        if (cancelled) return;
        setState("pending");
        setMessage("Payment confirmation is temporarily unavailable. We will check again automatically. If you were charged, do not pay again.");
        retry();
      }
    };

    void verify();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [order_id, sync, navigate, queryClient, attempt]);

  const icon = {
    verifying: <Loader2 className="w-10 h-10 text-primary animate-spin" />,
    success: <CheckCircle2 className="w-10 h-10 text-primary" />,
    failed: <XCircle className="w-10 h-10 text-destructive" />,
    timeout: <Clock className="w-10 h-10 text-muted-foreground" />,
    pending: <Loader2 className="w-10 h-10 text-muted-foreground animate-spin" />,
    test: <CheckCircle2 className="w-10 h-10 text-muted-foreground" />,
  }[state];

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-6 py-20 bg-background">
      <div className="w-full max-w-md text-center border border-border bg-card rounded-2xl p-10 shadow-xl">
        <div className="flex justify-center mb-6">{icon}</div>
        <h1 className="font-display text-2xl text-foreground mb-3">
          {state === "success" ? "Payment Successful" :
           state === "test" ? "Test Payment Verified" :
           state === "failed" ? "Payment Failed" :
           state === "timeout" ? "Payment Timed Out" :
           state === "pending" ? "Confirming Payment" :
           "Verifying Payment"}
        </h1>
        <p className="text-sm text-muted-foreground mb-8">{message}</p>
        <div className="flex flex-col gap-3">
          {state !== "success" && <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>Check payment again</Button> }
          <Button
            onClick={() => navigate({ to: "/dashboard" })}
            className="w-full py-3 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold tracking-[0.2em] uppercase"
          >
            Go to Dashboard
          </Button>
          {state !== "success" && (
            <Button
              onClick={() => navigate({ to: "/" })}
              className="w-full py-3 rounded-lg border border-border text-[11px] font-bold tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground"
            >
              Back to Home
            </Button>
          )}
        </div>
        {order_id && (
          <p className="mt-6 text-[10px] tracking-wider text-muted-foreground/60 font-mono">
            Order: {order_id}
          </p>
        )}
      </div>
    </main>
  );
}

function ErrorView({ message }: { message: string }) {
  return (
    <main className="min-h-[80vh] flex items-center justify-center p-6">
      <p className="text-muted-foreground">{message}</p>
    </main>
  );
}
