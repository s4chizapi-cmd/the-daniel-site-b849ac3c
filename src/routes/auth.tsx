import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Login | INFLUENIX" },
      { property: "og:description", content: "Log in or create your INFLUENIX account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Login | INFLUENIX" },
      { name: "description", content: "Log in or create your INFLUENIX account." },
    ],
  }),
  component: UserAuth,
});