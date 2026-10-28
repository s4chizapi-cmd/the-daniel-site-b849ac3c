import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "The Abhi — Social Media Growth Courses & Tools" },
      { name: "description", content: "The Abhi offers premium social media growth courses, tools, live classes, and tutorials for creators serious about organic reach." },
      { property: "og:title", content: "The Abhi — Social Media Growth Courses & Tools" },
      { property: "og:description", content: "Premium social media growth courses, tools, and live classes for creators serious about organic reach." },
      { property: "og:url", content: "https://theabhi.life/" },
    ],
    links: [{ rel: "canonical", href: "https://theabhi.life/" }],
  }),
  component: IndexPage,
});
