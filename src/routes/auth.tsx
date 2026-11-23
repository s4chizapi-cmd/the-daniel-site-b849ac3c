import { createFileRoute } from "@tanstack/react-router";
import UserAuth from "@/pages/UserAuth";
import { communityAuthDestination } from "@/lib/auth-destination";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: "/community" } => {
    const redirect = communityAuthDestination(search["redirect"]);
    return redirect ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { property: "og:title", content: "Login | INFLUENIX" },
      { property: "og:description", content: "Log in or create your INFLUENIX account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Login | INFLUENIX" },
      { name: "description", content: "Log in or create your INFLUENIX account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { redirect } = Route.useSearch();
  return <UserAuth returnTo={redirect} />;
}