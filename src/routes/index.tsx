import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const CoursesHome = lazy(() => import("@/pages/Index"));

const COURSES_TITLE = "INFLUENIX — Social Media Growth Courses & Tools";
const COURSES_DESC =
  "Premium social media growth courses, tools, and live classes for creators serious about organic reach.";

export const Route = createFileRoute("/")({
  head: () => {
    const title = COURSES_TITLE;
    const description = COURSES_DESC;
    return {
      links: [{ rel: "canonical", href: "https://influenix.site/" }],
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://influenix.site/" },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
    };
  },
  component: HomeRoute,
});

function HomeRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <CoursesHome />
    </Suspense>
  );
}
