import { createFileRoute } from "@tanstack/react-router";
import VideoDownloader from "@/pages/VideoDownloader";

export const Route = createFileRoute("/downloader")({
  head: () => ({
    meta: [
      { title: "Video Downloader | James Portal" },
      { name: "description", content: "Use the James Portal video downloader tool." },
    ],
  }),
  component: VideoDownloader,
});