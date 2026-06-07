import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/UserDashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard | James Portal" },
      { name: "description", content: "View your James Portal courses, classes, videos, and payment requests." },
    ],
  }),
  component: UserDashboard,
});