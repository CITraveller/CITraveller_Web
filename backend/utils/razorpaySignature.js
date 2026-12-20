import crypto from "node:crypto";

/**
 * Constant-time HMAC-SHA256 verification helper for Razorpay checkout & webhooks.
 */
export function verifyHmacSignature(payload, expectedSignature, secret) {
  if (!payload || !expectedSignature || !secret) return false;
  const computed = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(String(expectedSignature), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyCheckoutSignature({ orderId, paymentId, signature, secret }) {
  return verifyHmacSignature(`${orderId}|${paymentId}`, signature, secret);
}
