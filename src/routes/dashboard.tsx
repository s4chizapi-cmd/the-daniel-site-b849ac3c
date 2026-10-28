import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/UserDashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:title", content: "Dashboard | The Abhi" },
      { property: "og:description", content: "View your The Abhi courses, classes, videos, and payment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Dashboard | The Abhi" },
      { name: "description", content: "View your The Abhi courses, classes, videos, and payment requests." },
    ],
  }),
  component: UserDashboard,
});