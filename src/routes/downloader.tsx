import { createFileRoute } from "@tanstack/react-router";
import VideoDownloader from "@/pages/VideoDownloader";

export const Route = createFileRoute("/downloader")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Video Downloader | The Daniel" },
      { name: "description", content: "Use The Daniel video downloader tool to quickly save social media videos from Instagram, TikTok, YouTube and more for offline viewing." },
      { property: "og:title", content: "Video Downloader | The Daniel" },
      { property: "og:description", content: "Quickly save social media videos for offline viewing with The Daniel's free downloader tool." },
      { property: "og:url", content: "https://thedaniel.site/downloader" },
    ],
    links: [{ rel: "canonical", href: "https://thedaniel.site/downloader" }],
  }),
  component: VideoDownloader,
});
