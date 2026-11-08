import { afterEach, describe, expect, it, vi } from "vitest";
import { encryptGatewayCredentials, decryptGatewayCredentials } from "./gateway-crypto.server";
import { gatewayConfigured, resolveGatewayKeys } from "./gateway-settings.server";
afterEach(() => vi.unstubAllEnvs());
describe("secure admin payment settings", () => {
 for (const provider of ["zapupi", "oxapay"] as const) {
  const field = provider === "zapupi" ? "zapKey" : "merchant";
  it(`${provider} replaces the old key with the admin's new key`, () => {
   expect(resolveGatewayKeys(provider, { [field]: "new-test-only" }, "old-test-only")[field]).toBe("new-test-only");
  });
  it(`${provider} removal never reactivates an environment key`, () => {
   const keys = resolveGatewayKeys(provider, { [field]: "" }, "old-test-only");
   expect(keys[field]).toBe("");
   expect(gatewayConfigured(provider, keys)).toBe(false);
  });
 }
 it("preserves existing environment UPI key for legacy mode-only settings", () => {
  expect(resolveGatewayKeys("zapupi", { mode: "test" }, "test-only")).toEqual({ zapKey: "test-only", mode: "test" });
 });
 it("encrypts credentials and binds them to their provider", () => {
  vi.stubEnv("PAYMENT_SETTINGS_ENCRYPTION_KEY", "synthetic-test-only-encryption-key");
  const input = { merchant: "synthetic-test-only-credential" };
  const encrypted = encryptGatewayCredentials("oxapay", input);
  expect(decryptGatewayCredentials("oxapay", encrypted)).toEqual(input);
  expect(() => decryptGatewayCredentials("zapupi", encrypted)).toThrow();
 });
 it("rejects altered encrypted storage", () => {
  vi.stubEnv("PAYMENT_SETTINGS_ENCRYPTION_KEY", "synthetic-test-only-encryption-key");
  const encrypted = encryptGatewayCredentials("oxapay", { merchant: "synthetic-test-only" });
  const parts = encrypted.split("."); parts[2] = Buffer.from("tampered-test-data").toString("base64");
  expect(() => decryptGatewayCredentials("oxapay", parts.join("."))).toThrow();
 });
 it("requires one Zap Key without a second secret", () => {
  expect(gatewayConfigured("zapupi", { zapKey: "test-only" })).toBe(true);
  expect(gatewayConfigured("zapupi", { zapKey: "" })).toBe(false);
  expect(gatewayConfigured("zapupi", { token: "test-only", secret: "test-only" })).toBe(false);
  expect(gatewayConfigured("oxapay", { merchant: "" })).toBe(false);
  expect(gatewayConfigured("oxapay", { merchant: "test-only" })).toBe(true);
 });
});
