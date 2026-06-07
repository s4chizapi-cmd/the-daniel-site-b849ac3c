import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Login | James Portal" },
      { name: "description", content: "James Portal admin login." },
    ],
  }),
  component: AdminLogin,
});