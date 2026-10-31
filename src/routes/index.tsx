import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import PersonalSite from "@/pages/PersonalSite";
import { getSiteMode } from "@/lib/site-mode.functions";
import { siteModeForHost } from "@/lib/site-mode";

const CoursesHome = lazy(() => import("@/pages/Index"));

const PERSONAL_TITLE = "Abhishek Sharma — Founder, Builder & AI Growth Strategist";
const PERSONAL_DESC =
  "Abhishek Sharma (The Abhi) — founder of Buildwell Studio, OrganicSMM, CoreSkils, Zyrozo & AutoClipper. Building AI-driven social growth and automation for global brands.";
const COURSES_TITLE = "The Abhi — Social Media Growth Courses & Tools";
const COURSES_DESC =
  "Premium social media growth courses, tools, and live classes for creators serious about organic reach.";

export const Route = createFileRoute("/")({
  loader: async () => {
    if (typeof window !== "undefined") {
      return { mode: siteModeForHost(window.location.hostname) };
    }
    return getSiteMode();
  },
  head: ({ loaderData }) => {
    const personal = loaderData?.mode !== "courses";
    const title = personal ? PERSONAL_TITLE : COURSES_TITLE;
    const description = personal ? PERSONAL_DESC : COURSES_DESC;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: personal ? "profile" : "website" },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
    };
  },
  component: HomeRoute,
});

function HomeRoute() {
  const { mode } = Route.useLoaderData();
  if (mode === "courses") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <CoursesHome />
      </Suspense>
    );
  }
  return <PersonalSite />;
}
