import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Login | The Daniel" },
      { name: "description", content: "The Daniel admin login." },
    ],
  }),
  component: AdminLogin,
});