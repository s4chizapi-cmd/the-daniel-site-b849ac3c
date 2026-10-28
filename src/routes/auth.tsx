import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Login | The Abhi" },
      { property: "og:description", content: "Log in or create your The Abhi account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Login | The Abhi" },
      { name: "description", content: "Log in or create your The Abhi account." },
    ],
  }),
  component: UserAuth,
});