import { createFileRoute } from "@tanstack/react-router";
import RefundPolicy from "@/pages/RefundPolicy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund Policy | The Daniel" },
      { name: "description", content: "Read the The Daniel refund policy for courses and services." },
    ],
  }),
  component: RefundPolicy,
});