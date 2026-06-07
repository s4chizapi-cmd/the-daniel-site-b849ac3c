import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login | The Daniel" },
      { name: "description", content: "Log in or create your The Daniel account." },
    ],
  }),
  component: UserAuth,
});