import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | The Daniel" },
      { name: "description", content: "Answers to common The Daniel questions about courses, payments, refunds, and support." },
    ],
  }),
  component: FAQ,
});