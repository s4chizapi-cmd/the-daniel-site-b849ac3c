import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/UserDashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard | The Daniel" },
      { name: "description", content: "View your The Daniel courses, classes, videos, and payment requests." },
    ],
  }),
  component: UserDashboard,
});