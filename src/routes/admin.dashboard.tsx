import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/AdminDashboard";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Admin Dashboard | The Daniel" },
      { property: "og:description", content: "Manage The Daniel content, classes, products, and payment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Dashboard | The Daniel" },
      { name: "description", content: "Manage The Daniel content, classes, products, and payment requests." },
    ],
  }),
  component: AdminDashboard,
});