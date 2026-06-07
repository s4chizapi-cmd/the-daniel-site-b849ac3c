import { createFileRoute } from "@tanstack/react-router";
import Terms from "@/pages/Terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms | The Daniel" },
      { name: "description", content: "Review the The Daniel terms of service." },
    ],
  }),
  component: Terms,
});