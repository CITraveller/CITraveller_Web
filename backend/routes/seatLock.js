import express from "express";
import logger from "../utils/logger.js";
import { verifyCheckoutSignature, verifyHmacSignature } from "../utils/razorpaySignature.js";

const router = express.Router();

const DEFAULT_TOKEN_AMOUNT_INR = Number(process.env.SEAT_LOCK_AMOUNT_INR || 2000);

export function isSeatLockEnabled() {
  return (
    process.env.ENABLE_SEAT_LOCK === "true" &&
    Boolean(process.env.RAZORPAY_KEY_ID) &&
    Boolean(process.env.RAZORPAY_KEY_SECRET)
  );
}

router.get("/config", (_req, res) => {
  const enabled = isSeatLockEnabled();
  res.json({
    enabled,
    keyId: enabled ? process.env.RAZORPAY_KEY_ID : null,
    defaultTokenAmountInr: DEFAULT_TOKEN_AMOUNT_INR,
    currency: "INR",
    refundPolicySummary:
      "100% refundable seat-lock token if cancelled within the confirmed free-cancellation window before hotel/flight ticketing.",
  });
});

router.post("/seat-lock/order", async (req, res) => {
  if (!isSeatLockEnabled()) {
    return res.status(503).json({
      error: "Instant seat-lock is currently disabled. Please use Get Quote.",
    });
  }

  const { packageId, packageTitle, customerName, customerPhone, amountInr } = req.body || {};
  if (!customerName || !customerPhone) {
    return res.status(400).json({ error: "Name and phone number are required to lock a seat." });
  }

  const amount = Math.max(500, Math.min(50000, Number(amountInr || DEFAULT_TOKEN_AMOUNT_INR)));
  const receipt = `ci_sl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  try {
    const auth = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // paise
        currency: "INR",
        receipt,
        notes: {
          package_id: String(packageId || ""),
          package_title: String(packageTitle || "").slice(0, 100),
          customer_name: String(customerName).slice(0, 80),
          customer_phone: String(customerPhone).slice(0, 20),
        },
      }),
    });

    const order = await response.json();
    if (!response.ok || !order.id) {
      logger.warn(`Razorpay order creation failed: ${JSON.stringify(order)}`);
      return res.status(502).json({ error: "Unable to create Razorpay order." });
    }

    return res.status(201).json({
      orderId: order.id,
      receipt: order.receipt,
      amount: order.amount,
      amountInr: amount,
      currency: order.currency || "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    logger.error(`Razorpay order error: ${err.message}`);
    return res.status(502).json({ error: "Payment gateway unreachable." });
  }
});

router.post("/seat-lock/verify", (req, res) => {
  if (!isSeatLockEnabled()) {
    return res.status(503).json({ error: "Seat-lock is disabled." });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const valid = verifyCheckoutSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    secret: process.env.RAZORPAY_KEY_SECRET,
  });

  if (!valid) {
    return res.status(400).json({ verified: false, error: "Invalid payment signature." });
  }

  logger.info(`Verified Razorpay seat-lock payment ${razorpay_payment_id} for order ${razorpay_order_id}`);
  return res.json({
    verified: true,
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });
});

router.post("/seat-lock/webhook", (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers["x-razorpay-signature"];
  const rawBody = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});

  if (!webhookSecret || !verifyHmacSignature(rawBody, signature, webhookSecret)) {
    return res.status(400).json({ error: "Invalid webhook signature." });
  }

  const event = req.body?.event || "unknown";
  logger.info(`Verified Razorpay webhook received: ${event}`);
  return res.json({ received: true, event });
});

export default router;
