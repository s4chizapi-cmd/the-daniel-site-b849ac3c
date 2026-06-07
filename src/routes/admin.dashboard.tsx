import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/AdminDashboard";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | The Daniel" },
      { name: "description", content: "Manage The Daniel content, classes, products, and payment requests." },
    ],
  }),
  component: AdminDashboard,
});