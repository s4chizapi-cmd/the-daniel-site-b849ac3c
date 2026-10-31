// Decides which homepage a hostname gets. The original course site stays on its
// own domains; every other host (theabhi.life, Vercel, preview) gets the personal site.
export type SiteMode = "personal" | "courses";

const COURSE_HOSTS = new Set([
  "thedaniel.site",
  "www.thedaniel.site",
  "the-daniel-site.lovable.app",
]);

export function siteModeForHost(host: string | null | undefined): SiteMode {
  const h = (host ?? "").toLowerCase().split(":")[0].trim();
  return COURSE_HOSTS.has(h) ? "courses" : "personal";
}
