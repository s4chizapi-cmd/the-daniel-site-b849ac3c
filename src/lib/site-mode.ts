// This disconnected project serves the restored course site on every host.
export type SiteMode = "personal" | "courses";

export function siteModeForHost(_host: string | null | undefined): SiteMode {
  return "courses";
}
