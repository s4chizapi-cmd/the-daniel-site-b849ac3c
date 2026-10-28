import { createFileRoute } from "@tanstack/react-router";
import Terms from "@/pages/Terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms of Service | The Abhi" },
      { name: "description", content: "Review The Abhi terms of service and usage conditions covering our courses, tools, live classes, and community services." },
      { property: "og:title", content: "Terms of Service | The Abhi" },
      { property: "og:description", content: "Terms of service and usage conditions for The Abhi courses and tools." },
      { property: "og:url", content: "https://theabhi.life/terms" },
    ],
    links: [{ rel: "canonical", href: "https://theabhi.life/terms" }],
  }),
  component: Terms,
});
