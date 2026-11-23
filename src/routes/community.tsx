import { createFileRoute } from "@tanstack/react-router";
import CommunityChat from "@/pages/CommunityChat";

export const Route = createFileRoute("/community")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Community Group Chat | INFLUENIX" },
      {
        name: "description",
        content: "Join the INFLUENIX community group chat — connect with creators, share photos, files, and learn together in real time.",
      },
      { property: "og:title", content: "Community Group Chat | INFLUENIX" },
      {
        property: "og:description",
        content: "Join the INFLUENIX community group chat — connect with creators, share photos, files, and learn together in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CommunityChat,
});