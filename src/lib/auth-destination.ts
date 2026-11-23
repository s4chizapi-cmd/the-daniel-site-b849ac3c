// Only explicitly supported in-app destinations may override the normal login flow.
export function communityAuthDestination(value: unknown): "/community" | undefined {
  return value === "/community" ? "/community" : undefined;
}