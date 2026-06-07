import { createFileRoute } from "@tanstack/react-router";
import Terms from "@/pages/Terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms | James Portal" },
      { name: "description", content: "Review the James Portal terms of service." },
    ],
  }),
  component: Terms,
});