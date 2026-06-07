import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "James Portal" },
      { name: "description", content: "James Portal offers social media growth courses, tools, live classes, and tutorials." },
      { property: "og:title", content: "James Portal" },
      { property: "og:description", content: "Social media growth tools, courses, and premium learning resources." },
    ],
  }),
  component: IndexPage,
});
