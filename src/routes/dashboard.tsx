import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/UserDashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:title", content: "Dashboard | INFLUENIX" },
      { property: "og:description", content: "View your INFLUENIX courses, classes, videos, and payment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Dashboard | INFLUENIX" },
      { name: "description", content: "View your INFLUENIX courses, classes, videos, and payment requests." },
    ],
  }),
  component: UserDashboard,
});