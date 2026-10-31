import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { siteModeForHost } from "./site-mode";

export const getSiteMode = createServerFn({ method: "GET" }).handler(async () => {
  const req = getRequest();
  let host: string | null = null;
  try {
    host = new URL(req.url).hostname;
  } catch {
    host = req.headers.get("host");
  }
  return { mode: siteModeForHost(host) };
});
