import { createFileRoute } from "@tanstack/react-router";
import RefundPolicy from "@/pages/RefundPolicy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Refund Policy | The Daniel" },
      { name: "description", content: "Read The Daniel refund policy for courses and services, including eligibility, process, and non-refundable items." },
      { property: "og:title", content: "Refund Policy | The Daniel" },
      { property: "og:description", content: "Refund eligibility, process, and non-refundable items for The Daniel courses and services." },
      { property: "og:url", content: "https://thedaniel.site/refund-policy" },
    ],
    links: [{ rel: "canonical", href: "https://thedaniel.site/refund-policy" }],
  }),
  component: RefundPolicy,
});
