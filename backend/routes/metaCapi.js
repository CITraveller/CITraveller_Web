import crypto from "node:crypto";
import express from "express";
import logger from "../utils/logger.js";

const router = express.Router();

const ALLOWED_EVENTS = new Set(["Lead", "Contact", "ViewContent", "InitiateCheckout", "Purchase"]);

export function sha256Normalize(value = "") {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return undefined;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export function normalizePhoneForMeta(phone = "") {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (!digits) return undefined;
  // Default Indian 10-digit numbers to country code 91
  const e164 = digits.length === 10 ? `91${digits}` : digits;
  return sha256Normalize(e164);
}

/**
 * Server-side Meta Conversions API proxy.
 * Reads META_PIXEL_ID and META_CAPI_ACCESS_TOKEN exclusively from env vars.
 * If env vars are not configured yet, responds 202 (skipped) without erroring.
 */
router.post("/meta-capi", async (req, res) => {
  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  const testEventCode = process.env.META_TEST_EVENT_CODE;

  const {
    event_name,
    event_id,
    event_source_url,
    fbp,
    fbc,
    user_data = {},
    custom_data = {},
  } = req.body || {};

  if (!ALLOWED_EVENTS.has(event_name)) {
    return res.status(400).json({ error: "Unsupported event_name." });
  }

  if (!pixelId || !accessToken) {
    return res.status(202).json({
      sent: false,
      reason: "META_PIXEL_ID or META_CAPI_ACCESS_TOKEN not configured.",
    });
  }

  const clientIp =
    (req.headers["cf-connecting-ip"] ||
      String(req.headers["x-forwarded-for"] || "").split(",")[0] ||
      req.ip ||
      "").trim() || undefined;
  const userAgent = req.headers["user-agent"] || undefined;

  const hashedEmail = sha256Normalize(user_data.email);
  const hashedPhone = normalizePhoneForMeta(user_data.phone);
  const firstName = user_data.name ? sha256Normalize(String(user_data.name).split(/\s+/)[0]) : undefined;

  const payload = {
    data: [
      {
        event_name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: event_id || undefined,
        action_source: "website",
        event_source_url: event_source_url || "https://www.citraveller.com/",
        user_data: {
          em: hashedEmail ? [hashedEmail] : undefined,
          ph: hashedPhone ? [hashedPhone] : undefined,
          fn: firstName ? [firstName] : undefined,
          client_ip_address: clientIp,
          client_user_agent: userAgent,
          fbp: fbp || undefined,
          fbc: fbc || undefined,
        },
        custom_data,
      },
    ],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;
    const response = await fetch(graphUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      logger.warn(`Meta CAPI returned ${response.status}: ${JSON.stringify(data)}`);
      return res.status(502).json({ sent: false, error: "Meta CAPI upstream error." });
    }
    return res.status(200).json({ sent: true, events_received: data.events_received || 1 });
  } catch (err) {
    logger.warn(`Meta CAPI network failure: ${err.message}`);
    return res.status(502).json({ sent: false, error: "Meta CAPI network error." });
  }
});

export default router;
