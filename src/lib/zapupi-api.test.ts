import { describe, expect, it } from "vitest";
import { zapRequestInit, verifiedZapCheckout, zapTransactionMode } from "./zapupi-api.server";

describe("official ZapUPI single-key contract", () => {
  it("authenticates JSON requests with one zap_key, never token or secret fields", () => {
    const init = zapRequestInit("synthetic-test-key", { order_id: "ORDER123", amount: 999 });
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "content-type": "application/json" });
    expect(JSON.parse(init.body)).toEqual({ order_id: "ORDER123", amount: 999, zap_key: "synthetic-test-key" });
    expect(() => zapRequestInit("", { order_id: "ORDER123" })).toThrow();
  });
  it("accepts only the selected documented provider environment", () => {
    const response = { status: "success", order_id: "ORDER123", environment: "test", txn_id: "DUMMY123", payment_url: "https://pay.zapupi.com/example" };
    expect(verifiedZapCheckout(response, "ORDER123", "test").environment).toBe("test");
    expect(() => verifiedZapCheckout(response, "ORDER123", "live")).toThrow();
    expect(() => verifiedZapCheckout({ ...response, environment: "cashier", txn_id: "synthetic-live" }, "ORDER123", "test")).toThrow();
    expect(() => verifiedZapCheckout(response, "OTHER", "test")).toThrow();
  });
  it("recognizes both live environments and treats DUMMY references as tests", () => {
    expect(zapTransactionMode("cashier", "synthetic-live")).toBe("live");
    expect(zapTransactionMode("zappay", "synthetic-live")).toBe("live");
    expect(zapTransactionMode("cashier", "DUMMY123")).toBe("test");
    expect(() => zapTransactionMode("unknown", "synthetic-live")).toThrow();
  });
});