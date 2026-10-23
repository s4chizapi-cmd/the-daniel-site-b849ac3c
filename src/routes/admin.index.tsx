import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Admin Login | The Daniel" },
      { property: "og:description", content: "The Daniel admin portal for managing course content, live classes, and student enrollments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Login | The Daniel" },
      { name: "description", content: "The Daniel admin portal for managing course content, live classes, and student enrollments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});
