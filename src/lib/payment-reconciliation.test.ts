import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ read: vi.fn(), update: vi.fn(), rpc: vi.fn() }));
vi.mock("./gateway-settings.server", () => ({
  loadGateway: async () => ({ enabled: true, keys: { zapKey: "synthetic-key", mode: "live" } }),
  gatewayConfigured: () => true,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }),
      update: () => ({ eq: () => ({ eq: mocks.update }) }),
    }),
    rpc: mocks.rpc,
  },
}));
import { reconcilePayment } from "./course-payments.server";

const payment = {
  order_id: `COURSE_${"a".repeat(32)}`, provider: "zapupi", provider_payment_id: null,
  amount_inr: 999, currency: "INR", course_id: "course-1", unlocked: false,
};

describe("successful payment reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.update.mockResolvedValue({ error: null });
    mocks.read.mockResolvedValue({ data: { unlocked: true, course_id: "course-1" }, error: null });
  });
  it("returns success when a webhook unlocks during a stale failed status check", async () => {
    const response = { status: "success", data: {
      order_id: payment.order_id, amount: 999, status: "failed", environment: "cashier",
    } };
    await expect(reconcilePayment(payment, response)).resolves.toMatchObject({ unlocked: true, status: "success" });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("returns verified stored success when the provider response is unavailable or invalid", async () => {
    await expect(reconcilePayment(payment, { status: "error" })).resolves.toMatchObject({ unlocked: true, status: "success" });
  });
  it("does not grant access when verification fails and the stored payment is locked", async () => {
    mocks.read.mockResolvedValue({ data: { unlocked: false, course_id: "course-1" }, error: null });
    await expect(reconcilePayment(payment, { status: "error" })).rejects.toThrow();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});