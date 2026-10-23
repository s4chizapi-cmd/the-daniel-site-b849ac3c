import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Login | The Daniel" },
      { property: "og:description", content: "Log in or create your The Daniel account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Login | The Daniel" },
      { name: "description", content: "Log in or create your The Daniel account." },
    ],
  }),
  component: UserAuth,
});