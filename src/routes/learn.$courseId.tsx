import { createFileRoute } from "@tanstack/react-router";
import LearnCourse from "@/pages/LearnCourse";

export const Route = createFileRoute("/learn/$courseId")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Learn | The Abhi" },
      { name: "description", content: "Watch lessons, take notes, submit assignments and ask questions." },
      { property: "og:title", content: "Learn | The Abhi" },
      { property: "og:description", content: "Watch lessons, take notes, submit assignments and ask questions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LearnCourse,
});
