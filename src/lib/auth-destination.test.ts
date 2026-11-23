import { describe, expect, it } from "vitest";
import { communityAuthDestination } from "./auth-destination";

describe("community login and signup destination", () => {
  it("returns members to the shared community instead of home", () => {
    expect(communityAuthDestination("/community")).toBe("/community");
  });
  it("preserves the default destination when no community link was used", () => {
    expect(communityAuthDestination(undefined)).toBeUndefined();
  });
  it("rejects external, conflicting and unsupported destinations", () => {
    for (const value of ["https://example.com", "//example.com", "/admin", ["/community", "/admin"]]) {
      expect(communityAuthDestination(value)).toBeUndefined();
    }
  });
});