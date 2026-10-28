import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Admin Login | The Abhi" },
      { property: "og:description", content: "The Abhi admin portal for managing course content, live classes, and student enrollments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Login | The Abhi" },
      { name: "description", content: "The Abhi admin portal for managing course content, live classes, and student enrollments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});
