import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/AdminDashboard";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Admin Dashboard | INFLUENIX" },
      { property: "og:description", content: "Manage INFLUENIX courses, classes, and secure payment settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Dashboard | INFLUENIX" },
      { name: "description", content: "Manage INFLUENIX courses, classes, and secure payment settings." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});