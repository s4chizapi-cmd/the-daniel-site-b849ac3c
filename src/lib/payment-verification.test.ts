import { describe, expect, it } from "vitest";
import { parseCoursePrice, secureCheckoutUrl, verifiedPayment, type ExpectedPayment } from "./payment-verification";
import { validOxaPaySignature } from "./course-payments.server";
import { createHmac } from "node:crypto";
const order: ExpectedPayment = { order_id: "COURSE_" + "a".repeat(32), provider: "zapupi", provider_payment_id: null, amount_inr: 999, currency: "INR" };
const zap = (status: string, amount = "999") => ({ status: "success", data: { order_id: order.order_id, status, amount, pay_amount: amount, environment: "cashier", txn_id: "synthetic-transaction" } });
describe("verified automatic course enrollment", () => {
 it("enrolls only after ZapUPI's inner transaction succeeds", () => {
  expect(verifiedPayment(order, zap("Success")).paid).toBe(true);
  expect(verifiedPayment(order, zap("Pending")).paid).toBe(false);
  expect(verifiedPayment(order, zap("Failed")).paid).toBe(false);
  expect(() => verifiedPayment(order, { status: "success" })).toThrow();
 });
 it("rejects payment for another order or the wrong amount", () => {
  expect(() => verifiedPayment(order, zap("Success", "1"))).toThrow();
  expect(() => verifiedPayment(order, { status: "success", data: { ...zap("Success").data, order_id: "other" } })).toThrow();
 });
 it("never enrolls test or DUMMY payments", () => {
  expect(verifiedPayment(order, { ...zap("Success"), data: { ...zap("Success").data, environment: "test" } }).paid).toBe(false);
  expect(verifiedPayment(order, { ...zap("Success"), data: { ...zap("Success").data, txn_id: "DUMMY123" } }).paid).toBe(false);
 });
 it("rejects missing environment and underpaid successful UPI orders", () => {
  expect(() => verifiedPayment(order, { ...zap("Success"), data: { ...zap("Success").data, environment: undefined } })).toThrow();
  expect(() => verifiedPayment(order, { ...zap("Success"), data: { ...zap("Success").data, pay_amount: 1 } })).toThrow();
 });
 it("binds successful UPI updates to the saved transaction reference", () => {
  expect(() => verifiedPayment({ ...order, provider_payment_id: "another-transaction" }, zap("Success"))).toThrow();
 });
 it("enrolls crypto orders only after paid, with matching currency and tracking reference", () => {
  const cryptoOrder = { ...order, provider: "oxapay", provider_payment_id: "123" };
  const response = { status: 200, data: { order_id: order.order_id, track_id: "123", amount: 999, currency: "INR", status: "paid" } };
  expect(verifiedPayment(cryptoOrder, response).paid).toBe(true);
  expect(verifiedPayment(cryptoOrder, { ...response, data: { ...response.data, status: "paying" } }).paid).toBe(false);
  expect(() => verifiedPayment(cryptoOrder, { ...response, data: { ...response.data, currency: "USD" } })).toThrow();
  expect(() => verifiedPayment(cryptoOrder, { ...response, data: { ...response.data, track_id: "456" } })).toThrow();
 });
 it("authenticates OxaPay callbacks over the unchanged body", () => {
  const body = '{"status":"paid"}'; const key = "test-only-key";
  const signature = createHmac("sha512", key).update(body).digest("hex");
  expect(validOxaPaySignature(body, signature, key)).toBe(true);
  expect(validOxaPaySignature(body + " ", signature, key)).toBe(false);
  expect(validOxaPaySignature(body, null, key)).toBe(false);
 });
 it("uses INR course prices without interpreting USD or descriptive prices as INR", () => {
  expect(parseCoursePrice("₹999")).toBe(999);
  expect(parseCoursePrice("₹1,999")).toBe(1999);
  expect(parseCoursePrice("$15")).toBe(0);
  expect(parseCoursePrice("Free")).toBe(0);
 });
 it("allows only secure provider checkout URLs", () => {
  expect(secureCheckoutUrl("https://pay.oxapay.com/123", "oxapay")).toContain("pay.oxapay.com");
  expect(() => secureCheckoutUrl("https://evil.test/123", "oxapay")).toThrow();
  expect(() => secureCheckoutUrl("http://api.zapupi.com/123", "zapupi")).toThrow();
 });
});
