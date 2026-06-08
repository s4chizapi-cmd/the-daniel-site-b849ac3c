import { createFileRoute } from "@tanstack/react-router";
import UserProfile from "@/pages/UserProfile";

export const Route = createFileRoute("/profile")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Profile | The Daniel" },
      { name: "description", content: "Manage your profile and account settings." },
    ],
  }),
  component: UserProfile,
});
