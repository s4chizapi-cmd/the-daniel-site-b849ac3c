import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";
import { syncCoursePayment } from "@/lib/zapupi.functions";

type Status = "verifying" | "success" | "failed" | "timeout" | "pending";

export const Route = createFileRoute("/payment/return")({
  validateSearch: (search: Record<string, unknown>) => ({
    order_id: (search.order_id as string) ?? "",
    status: (search.status as string) ?? "",
  }),
  head: () => ({ meta: [
    { title: "Payment Status | The Daniel" },
    { name: "description", content: "Check your The Daniel course payment status." },
    { property: "og:title", content: "Payment Status | The Daniel" },
    { property: "og:description", content: "Check your The Daniel course payment status." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: PaymentReturnPage,
  errorComponent: () => <ErrorView message="Something went wrong loading this page." />,
  notFoundComponent: () => <ErrorView message="Page not found." />,
});

function PaymentReturnPage() {
  const { order_id, status: gatewayStatus } = useSearch({ from: "/payment/return" });
  const navigate = useNavigate();
  const sync = useServerFn(syncCoursePayment);
  const [state, setState] = useState<Status>("verifying");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    if (!order_id) {
      setState("failed");
      setMessage("Missing order reference.");
      return;
    }
    let cancelled = false;

    const verify = async () => {
      try {
        const res = await sync({ data: { order_id } });
        if (cancelled) return;
        if (res?.unlocked) {
          setState("success");
          setMessage("Payment confirmed. Course unlocked!");
          setTimeout(() => navigate({ to: "/dashboard" }), 1800);
        } else if (gatewayStatus === "timeout") {
          setState("timeout");
          setMessage("Payment timed out. If you were charged, please contact support.");
        } else if (gatewayStatus === "failed") {
          setState("failed");
          setMessage("Payment failed or was cancelled. You can try again.");
        } else {
          setState("pending");
          setMessage("Payment is still being processed. Refresh in a minute or check your dashboard.");
        }
      } catch (e: any) {
        if (cancelled) return;
        setState("failed");
        setMessage(e?.message || "Could not verify payment.");
      }
    };

    void verify();
    return () => { cancelled = true; };
  }, [order_id, gatewayStatus, sync, navigate]);

  const icon = {
    verifying: <Loader2 className="w-10 h-10 text-primary animate-spin" />,
    success: <CheckCircle2 className="w-10 h-10 text-emerald-500" />,
    failed: <XCircle className="w-10 h-10 text-red-500" />,
    timeout: <Clock className="w-10 h-10 text-amber-500" />,
    pending: <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />,
  }[state];

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-6 py-20 bg-background">
      <div className="w-full max-w-md text-center border border-border bg-card rounded-2xl p-10 shadow-xl">
        <div className="flex justify-center mb-6">{icon}</div>
        <h1 className="font-display text-2xl text-foreground mb-3">
          {state === "success" ? "Payment Successful" :
           state === "failed" ? "Payment Failed" :
           state === "timeout" ? "Payment Timed Out" :
           state === "pending" ? "Payment Pending" :
           "Verifying Payment"}
        </h1>
        <p className="text-sm text-muted-foreground mb-8">{message}</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate({ to: "/dashboard" })}
            className="w-full py-3 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold tracking-[0.2em] uppercase"
          >
            Go to Dashboard
          </button>
          {state !== "success" && (
            <button
              onClick={() => navigate({ to: "/" })}
              className="w-full py-3 rounded-lg border border-border text-[11px] font-bold tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground"
            >
              Back to Home
            </button>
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
