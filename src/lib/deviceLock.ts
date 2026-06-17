import { supabase } from "@/integrations/supabase/client";

const FP_KEY = "td_device_fp";

/**
 * Generate a stable per-device fingerprint stored in localStorage.
 * Combines screen, timezone, language, UA, and a random salt persisted on first run.
 */
export function getDeviceFingerprint(): string {
  try {
    let fp = localStorage.getItem(FP_KEY);
    if (fp) return fp;

    const parts = [
      navigator.userAgent,
      navigator.language,
      `${screen.width}x${screen.height}x${screen.colorDepth}`,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.hardwareConcurrency ?? "",
      // random salt makes it unique per device install
      crypto.randomUUID(),
    ];
    fp = btoa(unescape(encodeURIComponent(parts.join("|")))).slice(0, 64);
    localStorage.setItem(FP_KEY, fp);
    return fp;
  } catch {
    return "unknown-device";
  }
}

export type DeviceCheckResult = {
  ok: boolean;
  reason: string;
  attempts_left?: number;
};

/**
 * Call after successful supabase login.
 * Returns ok=true if device is allowed; ok=false means the caller must signOut and show an error.
 */
export async function verifyDeviceLock(): Promise<DeviceCheckResult> {
  const fp = getDeviceFingerprint();
  const { data, error } = await supabase.rpc("check_and_lock_device", {
    _device_fingerprint: fp,
    _user_agent: navigator.userAgent.slice(0, 500),
    _ip_address: null,
  });

  if (error) {
    return { ok: false, reason: "rpc_error" };
  }
  return (data as DeviceCheckResult) ?? { ok: false, reason: "no_data" };
}

export function deviceErrorMessage(reason: string, attemptsLeft?: number): string {
  switch (reason) {
    case "banned":
    case "banned_now":
      return "Your account has been banned due to multiple device login attempts. Contact support.";
    case "device_mismatch":
      return `This account is locked to another device. ${attemptsLeft ?? 0} attempt(s) left before ban.`;
    case "not_authenticated":
      return "Session expired. Please login again.";
    default:
      return "Device verification failed. Please try again.";
  }
}
