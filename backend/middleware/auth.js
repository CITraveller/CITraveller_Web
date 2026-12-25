import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

/**
 * Reads the JWT from:
 *  1. Authorization: Bearer <token>   (set by the SPA's axios interceptor)
 *  2. admin_token httpOnly cookie      (set by /admin/login)
 *
 * Both paths are intentional — the SPA sends the Bearer header for
 * non-browser clients / local dev; the cookie provides httpOnly fallback
 * for browser requests.
 */
function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    const t = header.slice(7).trim();
    if (t) return t;
  }
  return req.cookies?.admin_token || null;
}

/**
 * Express middleware that enforces admin authentication.
 * Returns 401 for missing / invalid tokens.
 * Returns 403 if token is valid but the role is not "admin".
 */
export function requireAdmin(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ error: "Admin login required." });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error("JWT_SECRET is not set — cannot verify admin tokens.");
    return res.status(503).json({ error: "Authentication service unavailable." });
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],   // explicit algorithm list prevents alg:none attacks
    });

    if (payload.role !== "admin") {
      logger.warn(`Token with non-admin role attempted admin access: ${payload.role}`);
      return res.status(403).json({ error: "Admin access required." });
    }

    req.admin = payload;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }
    logger.warn(`Invalid admin token presented: ${err.message}`);
    return res.status(401).json({ error: "Invalid session. Please log in again." });
  }
}

export function requireQuotationAccess(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: "Admin login required." });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error("JWT_SECRET is not set — cannot verify admin tokens.");
    return res.status(503).json({ error: "Authentication service unavailable." });
  }

  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    const allowed = ["admin", "quotation_admin", "coupon_manager"];
    if (!allowed.includes(payload.role)) {
      return res.status(403).json({ error: "Access denied." });
    }
    req.admin = payload;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }
    return res.status(401).json({ error: "Invalid session. Please log in again." });
  }
}


/**
 * Allows full administrators and coupon managers.
 * Used ONLY for coupon-management endpoints.
 */
export function requireCouponAccess(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ error: "Admin login required." });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error("JWT_SECRET is not set — cannot verify admin tokens.");
    return res.status(503).json({ error: "Authentication service unavailable." });
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    const allowed = ["admin", "coupon_manager"];

    if (!allowed.includes(payload.role)) {
      logger.warn(`Role attempted coupon-management access: ${payload.role}`);
      return res.status(403).json({ error: "Coupon management access required." });
    }

    req.admin = payload;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }

    logger.warn(`Invalid coupon-management token: ${err.message}`);
    return res.status(401).json({ error: "Invalid session." });
  }
}
