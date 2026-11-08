import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "FAQ | INFLUENIX" },
      { name: "description", content: "Answers to common INFLUENIX questions about courses, payments, refunds, and support." },
      { property: "og:title", content: "FAQ | INFLUENIX" },
      { property: "og:description", content: "Common questions about INFLUENIX courses, payments, refunds, and support." },
      { property: "og:url", content: "https://influenix.site/faq" },
    ],
    links: [{ rel: "canonical", href: "https://influenix.site/faq" }],
  }),
  component: FAQ,
});
