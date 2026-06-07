import { createFileRoute } from "@tanstack/react-router";
import VideoDownloader from "@/pages/VideoDownloader";

export const Route = createFileRoute("/downloader")({
  head: () => ({
    meta: [
      { title: "Video Downloader | The Daniel" },
      { name: "description", content: "Use the The Daniel video downloader tool." },
    ],
  }),
  component: VideoDownloader,
});