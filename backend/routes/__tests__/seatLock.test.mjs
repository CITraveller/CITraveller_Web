import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { verifyCheckoutSignature, verifyHmacSignature } from "../../utils/razorpaySignature.js";

test("verifyCheckoutSignature validates authentic Razorpay HMAC-SHA256 signature", () => {
  const secret = "rzp_test_secret_123";
  const orderId = "order_Test12345";
  const paymentId = "pay_Test98765";
  const sig = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

  assert.equal(verifyCheckoutSignature({ orderId, paymentId, signature: sig, secret }), true);
  assert.equal(verifyCheckoutSignature({ orderId, paymentId, signature: "bad_sig", secret }), false);
});

test("verifyHmacSignature validates webhook payload signature and rejects tampered payloads", () => {
  const secret = "whsec_test_456";
  const payload = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_1" } } } });
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  assert.equal(verifyHmacSignature(payload, sig, secret), true);
  assert.equal(verifyHmacSignature(payload + " ", sig, secret), false);
});
