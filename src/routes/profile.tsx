import { createFileRoute } from "@tanstack/react-router";
import UserProfile from "@/pages/UserProfile";

export const Route = createFileRoute("/profile")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:title", content: "Profile | INFLUENIX" },
      { property: "og:description", content: "Manage your profile and account settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Profile | INFLUENIX" },
      { name: "description", content: "Manage your profile and account settings." },
    ],
  }),
  component: UserProfile,
});
