import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | James Portal" },
      { name: "description", content: "Answers to common James Portal questions about courses, payments, refunds, and support." },
    ],
  }),
  component: FAQ,
});