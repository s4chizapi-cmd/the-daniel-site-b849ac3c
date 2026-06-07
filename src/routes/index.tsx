import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Daniel" },
      { name: "description", content: "The Daniel offers social media growth courses, tools, live classes, and tutorials." },
      { property: "og:title", content: "The Daniel" },
      { property: "og:description", content: "Social media growth tools, courses, and premium learning resources." },
    ],
  }),
  component: IndexPage,
});
