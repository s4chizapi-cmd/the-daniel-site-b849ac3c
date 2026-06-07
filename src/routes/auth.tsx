import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login | James Portal" },
      { name: "description", content: "Log in or create your James Portal account." },
    ],
  }),
  component: UserAuth,
});