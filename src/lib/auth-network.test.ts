import { describe, expect, it } from "vitest";
import { isNetworkFetchError } from "./auth.functions";

describe("isNetworkFetchError", () => {
  it("matches browser Failed to fetch and Safari Load failed errors", () => {
    expect(isNetworkFetchError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isNetworkFetchError({ message: "Load failed" })).toBe(true);
    expect(isNetworkFetchError("NetworkError when attempting to fetch resource.")).toBe(true);
  });

  it("does not match normal authentication errors", () => {
    expect(isNetworkFetchError({ message: "Invalid login credentials" })).toBe(false);
    expect(isNetworkFetchError({ message: "User already registered" })).toBe(false);
    expect(isNetworkFetchError(null)).toBe(false);
  });
});