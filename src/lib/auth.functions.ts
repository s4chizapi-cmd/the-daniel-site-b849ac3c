import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { DeviceCheckResult } from "@/lib/deviceLock";

export type ServerAuthInput = {
  mode: "signup" | "login";
  email: string;
  password: string;
  name?: string;
  deviceFingerprint: string;
  userAgent: string;
};

export type ServerAuthResult =
  | {
      ok: true;
      accessToken: string;
      refreshToken: string;
      hasEnrollments: boolean;
    }
  | {
      ok: false;
      error: string;
      isAdmin?: boolean;
      deviceCheck?: DeviceCheckResult;
    };

export function isNetworkFetchError(err: unknown): boolean {
  const message =
    typeof err === "string"
      ? err
      : err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string"
        ? (err as { message: string }).message
        : "";
  return /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(message);
}

function createServerPublishableClient(accessToken?: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Server authentication is not configured.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (!accessToken && key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const serverAuthFallback = createServerFn({ method: "POST" })
  .inputValidator((input: ServerAuthInput) => {
    const email = input.email.trim();
    if (!email || !input.password) {
      throw new Error("Email and password are required.");
    }
    return {
      mode: input.mode,
      email,
      password: input.password,
      name: input.name?.trim() ?? "",
      deviceFingerprint: input.deviceFingerprint || "unknown-device",
      userAgent: (input.userAgent || "").slice(0, 500),
    };
  })
  .handler(async ({ data }): Promise<ServerAuthResult> => {
    const client = createServerPublishableClient();

    let accessToken = "";
    let refreshToken = "";
    let userId = "";

    if (data.mode === "signup") {
      const { data: signUpData, error: signUpError } = await client.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { full_name: data.name } },
      });
      if (signUpError) return { ok: false, error: signUpError.message };

      if (signUpData.session && signUpData.user) {
        accessToken = signUpData.session.access_token;
        refreshToken = signUpData.session.refresh_token;
        userId = signUpData.user.id;
      } else {
        const { data: loginData, error: loginError } = await client.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
        if (loginError || !loginData.session || !loginData.user) {
          return { ok: false, error: loginError?.message ?? "Could not sign in after signup." };
        }
        accessToken = loginData.session.access_token;
        refreshToken = loginData.session.refresh_token;
        userId = loginData.user.id;
      }
    } else {
      const { data: loginData, error: loginError } = await client.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (loginError || !loginData.session || !loginData.user) {
        return { ok: false, error: loginError?.message ?? "Invalid login credentials." };
      }
      accessToken = loginData.session.access_token;
      refreshToken = loginData.session.refresh_token;
      userId = loginData.user.id;
    }

    const authed = createServerPublishableClient(accessToken);

    // Admin accounts must sign in only via /admin.
    const { data: roles } = await authed.from("user_roles").select("role").eq("user_id", userId);
    if (roles?.some((r) => r.role === "admin")) {
      return { ok: false, error: "Admin account yahan login nahi hoga. /admin page se login karein.", isAdmin: true };
    }

    const { data: lockData, error: lockError } = await authed.rpc("check_and_lock_device", {
      _device_fingerprint: data.deviceFingerprint,
      _user_agent: data.userAgent,
    });
    const deviceCheck: DeviceCheckResult = lockError
      ? { ok: false, reason: "rpc_error" }
      : ((lockData as DeviceCheckResult | null) ?? { ok: false, reason: "no_data" });
    if (!deviceCheck.ok) {
      return { ok: false, error: "Device verification failed.", deviceCheck };
    }

    const { count } = await authed
      .from("enrollments")
      .select("course_id", { count: "exact", head: true })
      .eq("user_id", userId);

    return {
      ok: true,
      accessToken,
      refreshToken,
      hasEnrollments: (count ?? 0) > 0,
    };
  });

export type ServerAdminAuthResult =
  | { ok: true; accessToken: string; refreshToken: string }
  | { ok: false; error: string };

export const serverAdminAuthFallback = createServerFn({ method: "POST" })
  .inputValidator((input: { mode: "signup" | "login"; email: string; password: string }) => {
    const email = input.email.trim();
    if (!email || !input.password) {
      throw new Error("Email and password are required.");
    }
    return { mode: input.mode, email, password: input.password };
  })
  .handler(async ({ data }): Promise<ServerAdminAuthResult> => {
    const client = createServerPublishableClient();
    let accessToken = "";
    let refreshToken = "";
    let userId = "";

    if (data.mode === "signup") {
      const { data: signUpData, error: signUpError } = await client.auth.signUp({
        email: data.email,
        password: data.password,
      });
      if (signUpError) return { ok: false, error: signUpError.message };
      if (signUpData.session && signUpData.user) {
        accessToken = signUpData.session.access_token;
        refreshToken = signUpData.session.refresh_token;
        userId = signUpData.user.id;
      } else {
        const { data: loginData, error: loginError } = await client.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
        if (loginError || !loginData.session || !loginData.user) {
          return { ok: false, error: loginError?.message ?? "Login failed." };
        }
        accessToken = loginData.session.access_token;
        refreshToken = loginData.session.refresh_token;
        userId = loginData.user.id;
      }
    } else {
      const { data: loginData, error: loginError } = await client.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (loginError || !loginData.session || !loginData.user) {
        return { ok: false, error: loginError?.message ?? "Invalid login credentials." };
      }
      accessToken = loginData.session.access_token;
      refreshToken = loginData.session.refresh_token;
      userId = loginData.user.id;
    }

    const authed = createServerPublishableClient(accessToken);
    const { data: roles } = await authed.from("user_roles").select("role").eq("user_id", userId);
    if (!roles?.some((r) => r.role === "admin")) {
      return { ok: false, error: "You don't have admin access." };
    }
    return { ok: true, accessToken, refreshToken };
  });