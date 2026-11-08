import { createFileRoute } from "@tanstack/react-router";
import Terms from "@/pages/Terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms of Service | INFLUENIX" },
      { name: "description", content: "Review INFLUENIX terms of service and usage conditions covering our courses, tools, live classes, and community services." },
      { property: "og:title", content: "Terms of Service | INFLUENIX" },
      { property: "og:description", content: "Terms of service and usage conditions for INFLUENIX courses and tools." },
      { property: "og:url", content: "https://influenix.site/terms" },
    ],
    links: [{ rel: "canonical", href: "https://influenix.site/terms" }],
  }),
  component: Terms,
});
