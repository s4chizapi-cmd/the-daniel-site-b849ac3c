import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/UserDashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:title", content: "Dashboard | The Daniel" },
      { property: "og:description", content: "View your The Daniel courses, classes, videos, and payment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Dashboard | The Daniel" },
      { name: "description", content: "View your The Daniel courses, classes, videos, and payment requests." },
    ],
  }),
  component: UserDashboard,
});