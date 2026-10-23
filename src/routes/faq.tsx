import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "FAQ | The Daniel" },
      { name: "description", content: "Answers to common The Daniel questions about courses, payments, refunds, and support." },
      { property: "og:title", content: "FAQ | The Daniel" },
      { property: "og:description", content: "Common questions about The Daniel courses, payments, refunds, and support." },
      { property: "og:url", content: "https://thedaniel.site/faq" },
    ],
    links: [{ rel: "canonical", href: "https://thedaniel.site/faq" }],
  }),
  component: FAQ,
});
