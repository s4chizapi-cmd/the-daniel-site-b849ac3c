import { createFileRoute } from "@tanstack/react-router";
import Terms from "@/pages/Terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms of Service | The Daniel" },
      { name: "description", content: "Review The Daniel terms of service and usage conditions covering our courses, tools, live classes, and community services." },
      { property: "og:title", content: "Terms of Service | The Daniel" },
      { property: "og:description", content: "Terms of service and usage conditions for The Daniel courses and tools." },
      { property: "og:url", content: "https://thedaniel.site/terms" },
    ],
    links: [{ rel: "canonical", href: "https://thedaniel.site/terms" }],
  }),
  component: Terms,
});
