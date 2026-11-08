import { createFileRoute } from "@tanstack/react-router";
import VideoDownloader from "@/pages/VideoDownloader";

export const Route = createFileRoute("/downloader")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Video Downloader | INFLUENIX" },
      { name: "description", content: "Use INFLUENIX video downloader tool to quickly save social media videos from Instagram, TikTok, YouTube and more for offline viewing." },
      { property: "og:title", content: "Video Downloader | INFLUENIX" },
      { property: "og:description", content: "Quickly save social media videos for offline viewing with INFLUENIX's free downloader tool." },
      { property: "og:url", content: "https://influenix.site/downloader" },
    ],
    links: [{ rel: "canonical", href: "https://influenix.site/downloader" }],
  }),
  component: VideoDownloader,
});
