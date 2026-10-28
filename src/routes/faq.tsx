import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "FAQ | The Abhi" },
      { name: "description", content: "Answers to common The Abhi questions about courses, payments, refunds, and support." },
      { property: "og:title", content: "FAQ | The Abhi" },
      { property: "og:description", content: "Common questions about The Abhi courses, payments, refunds, and support." },
      { property: "og:url", content: "https://theabhi.life/faq" },
    ],
    links: [{ rel: "canonical", href: "https://theabhi.life/faq" }],
  }),
  component: FAQ,
});
