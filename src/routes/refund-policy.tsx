import { createFileRoute } from "@tanstack/react-router";
import RefundPolicy from "@/pages/RefundPolicy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund Policy | James Portal" },
      { name: "description", content: "Read the James Portal refund policy for courses and services." },
    ],
  }),
  component: RefundPolicy,
});