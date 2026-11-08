import { createFileRoute } from "@tanstack/react-router";
import RefundPolicy from "@/pages/RefundPolicy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Refund Policy | INFLUENIX" },
      { name: "description", content: "Read INFLUENIX refund policy for courses and services, including eligibility, process, and non-refundable items." },
      { property: "og:title", content: "Refund Policy | INFLUENIX" },
      { property: "og:description", content: "Refund eligibility, process, and non-refundable items for INFLUENIX courses and services." },
      { property: "og:url", content: "https://influenix.site/refund-policy" },
    ],
    links: [{ rel: "canonical", href: "https://influenix.site/refund-policy" }],
  }),
  component: RefundPolicy,
});
