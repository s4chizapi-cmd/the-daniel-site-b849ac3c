import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "The Daniel — Social Media Growth Courses & Tools" },
      { name: "description", content: "The Daniel offers premium social media growth courses, tools, live classes, and tutorials by Daniel Brooks for creators serious about organic reach." },
      { property: "og:title", content: "The Daniel — Social Media Growth Courses & Tools" },
      { property: "og:description", content: "Premium social media growth courses, tools, and live classes for creators serious about organic reach." },
      { property: "og:url", content: "https://thedaniel.site/" },
    ],
    links: [{ rel: "canonical", href: "https://thedaniel.site/" }],
  }),
  component: IndexPage,
});
