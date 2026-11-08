import { afterEach, describe, expect, it, vi } from "vitest";
import { encryptGatewayCredentials, decryptGatewayCredentials } from "./gateway-crypto.server";
import { gatewayConfigured, resolveGatewayKeys } from "./gateway-settings.server";
afterEach(() => vi.unstubAllEnvs());
describe("secure admin payment settings", () => {
 it("oxapay replaces the old key with the admin's new key", () => {
  expect(resolveGatewayKeys("oxapay", { merchant: "new-test-only" }, "old-test-only").merchant).toBe("new-test-only");
 });
 it("oxapay removal never reactivates an environment key", () => {
  const keys = resolveGatewayKeys("oxapay", { merchant: "" }, "old-test-only");
  expect(keys.merchant).toBe("");
  expect(gatewayConfigured("oxapay", keys)).toBe(false);
 });
 it("UPI uses the backend secret Zap Key over an old admin-saved key", () => {
  expect(resolveGatewayKeys("zapupi", { zapKey: "old-admin-test-only", mode: "live" }, "backend-test-only").zapKey).toBe("backend-test-only");
 });
 it("UPI falls back to the admin key only when no backend secret is set", () => {
  expect(resolveGatewayKeys("zapupi", { zapKey: "admin-test-only" }, "").zapKey).toBe("admin-test-only");
 });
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
