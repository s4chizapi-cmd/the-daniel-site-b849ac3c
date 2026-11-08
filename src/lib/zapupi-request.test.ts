import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("./gateway-settings.server", () => ({
  loadGateway: async () => ({ enabled: true, keys: { zapKey: "synthetic-key", mode: "live" } }),
  gatewayConfigured: () => true,
}));
import { providerRequest } from "./course-payments.server";
afterEach(() => vi.unstubAllGlobals());
describe("UPI backend requests", () => {
  it("uses the official host and JSON Zap Key for authenticated order status", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "success" }) });
    vi.stubGlobal("fetch", fetchMock);
    await providerRequest("zapupi", "/order-status", { order_id: "ORDER123" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://pay.zapupi.com/api/order-status");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ order_id: "ORDER123", zap_key: "synthetic-key" });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ "content-type": "application/json" });
  });
  it("does not expose provider error responses to callers", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(providerRequest("zapupi", "/order-status", { order_id: "ORDER123" })).rejects.toThrow("Payment provider is temporarily unavailable");
  });
  it("rejects an HTTP-success UPI failure without leaking its raw response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "error", message: "Invalid synthetic-private-value" }) }));
    await expect(providerRequest("zapupi", "/create-order", { order_id: "ORDER123", amount: 999 })).rejects.toThrow("The UPI service rejected this request.");
  });
  it("explains an exhausted merchant top-up balance to buyers", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "error", message: "Insufficient Topup Balance" }) }));
    await expect(providerRequest("zapupi", "/create-order", { order_id: "ORDER123", amount: 1999 })).rejects.toThrow("UPI payments are temporarily unavailable.");
  });
  it("identifies rejected authentication without returning the credential", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "error", message: "Invalid API key synthetic-private-value" }) }));
    await expect(providerRequest("zapupi", "/create-order", { order_id: "ORDER123", amount: 999 })).rejects.toThrow("UPI authentication was rejected.");
  });
});