import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getCommunityMediaSignedUrls = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { paths: string[] }) => {
    const paths = Array.isArray(data?.paths)
      ? Array.from(new Set(data.paths.filter((p): p is string => typeof p === "string" && p.trim().length > 0))).slice(0, 100)
      : [];
    return { paths };
  })
  .handler(async ({ data, context }) => {
    if (data.paths.length === 0) return { urls: {} as Record<string, string> };

    // Reject banned users
    const { data: banRow } = await context.supabase
      .from("banned_users")
      .select("user_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (banRow) return { urls: {} as Record<string, string> };

    // Only sign paths that are actually attached to a community message
    const { data: msgRows, error: msgErr } = await context.supabase
      .from("community_messages")
      .select("media_url")
      .in("media_url", data.paths);
    if (msgErr || !msgRows || msgRows.length === 0) {
      return { urls: {} as Record<string, string> };
    }

    const validPaths = Array.from(
      new Set(msgRows.map((r) => r.media_url).filter((u): u is string => Boolean(u))),
    );
    if (validPaths.length === 0) return { urls: {} as Record<string, string> };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("community-media")
      .createSignedUrls(validPaths, 3600);

    if (signErr || !signed) return { urls: {} as Record<string, string> };

    const urls: Record<string, string> = {};
    for (const item of signed) {
      if (item.path && item.signedUrl) {
        urls[item.path] = item.signedUrl;
      }
    }
    return { urls };
  });