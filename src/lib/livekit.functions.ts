import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Mints a LiveKit access token scoped to a specific live class room.
 * Admin -> publisher (can broadcast camera/mic/screen).
 * Enrolled student -> subscriber only.
 */
export const getLiveKitToken = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { liveClassId: string }) => {
    if (!data?.liveClassId || typeof data.liveClassId !== "string") {
      throw new Error("liveClassId required");
    }
    return data;
  })
  .handler(async ({ data, context }) => {
    const { AccessToken } = await import("livekit-server-sdk");
    const { supabase, userId, claims } = context;

    const url = process.env.LIVEKIT_URL;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    if (!url || !apiKey || !apiSecret) {
      throw new Error("LiveKit credentials not configured");
    }

    // Confirm user has access to this class (admin OR enrolled in its course)
    const { data: cls, error: clsErr } = await supabase
      .from("live_classes")
      .select("id, course_id, title")
      .eq("id", data.liveClassId)
      .maybeSingle();
    if (clsErr || !cls) throw new Error("Class not found or no access");

    // Determine role
    const { data: adminRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    const isAdmin = !!adminRow;

    const email = (claims as { email?: string } | null)?.email ?? "user";
    const roomName = `class-${cls.id}`;

    const at = new AccessToken(apiKey, apiSecret, {
      identity: userId,
      name: email,
      ttl: 60 * 60 * 4, // 4h
      metadata: JSON.stringify({ role: isAdmin ? "broadcaster" : "student" }),
      attributes: { role: isAdmin ? "broadcaster" : "student" },
    });
    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: isAdmin,
      canPublishData: true, // chat/reactions data channel (we use DB for persistence)
      canSubscribe: true,
    });

    const token = await at.toJwt();
    return {
      token,
      url,
      roomName,
      isAdmin,
      identity: userId,
      displayName: email,
    };
  });
