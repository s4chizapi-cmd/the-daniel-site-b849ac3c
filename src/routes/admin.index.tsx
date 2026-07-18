import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Login | The Daniel" },
      { name: "description", content: "The Daniel admin portal for managing course content, live classes, and student enrollments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});
