import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/AdminDashboard";

export const Route = createFileRoute("/admin/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Dashboard | James Portal" },
      { name: "description", content: "Manage James Portal content, classes, products, and payment requests." },
    ],
  }),
  component: AdminDashboard,
});