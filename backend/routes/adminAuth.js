import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import { requireAdmin, requireQuotationAccess } from "../middleware/auth.js";
import logger from "../utils/logger.js";

const router = express.Router();

// ── Strict rate limit ONLY on POST /login (not on /me or /logout) ─────────────
const loginLimiter = rateLimit({
  windowMs:               15 * 60 * 1000, // 15 min
  limit:                  10,             // max 10 failed login attempts per IP
  standardHeaders:        true,
  legacyHeaders:          false,
  skipSuccessfulRequests: true,
  message: { error: "Too many login attempts. Please wait 15 minutes." },
});

// ── Cookie settings ───────────────────────────────────────────────────────────
const isProd = process.env.NODE_ENV === "production";

function buildCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure:   isProd,
    maxAge:   2 * 60 * 60 * 1000,   // 2 hours
    path:     "/",
  };
}

// ── User registry ─────────────────────────────────────────────────────────────
// Each user: { usernameEnv, passwordHashEnv, role }
// Credentials are read from env vars so they stay out of source code.
//
//  Full admin    → ADMIN_USERNAME / ADMIN_PASSWORD_HASH
//  Quotation user→ QUOTATION_USERNAME / QUOTATION_PASSWORD_HASH
//
const USER_REGISTRY = [
  {
    usernameEnv:     "ADMIN_USERNAME",
    passwordHashEnv: "ADMIN_PASSWORD_HASH",
    role:            "admin",
  },
  {
    usernameEnv:     "QUOTATION_USERNAME",
    passwordHashEnv: "QUOTATION_PASSWORD_HASH",
    role:            "quotation_admin",
    hardcodedHash:   "$2b$12$VISdWR9yt5N5R6xKtRVPlus3rf1/hyKTFzHXI7fr9jnZwTSvEWGmm",
  },
  {
    usernameEnv:     "COUPON_MANAGER_USERNAME",
    passwordHashEnv: "COUPON_MANAGER_PASSWORD_HASH",
    role:            "coupon_manager",
    hardcodedUsername: "coupons@citraveller.com",
    hardcodedHash:   "$2b$12$f20mDXrfJccXJOZAmH7Z3.Di..hkNKpjorfkjL0S/6kmgoDSWvSfi",
  },
];

// ── POST /api/admin/login ─────────────────────────────────────────────────────
router.post(
  "/login",
  loginLimiter,
  body("username")
    .trim()
    .notEmpty().withMessage("Username is required.")
    .isLength({ max: 100 }).withMessage("Username too long."),
  body("password")
    .notEmpty().withMessage("Password is required.")
    .isLength({ max: 256 }).withMessage("Password too long."),

  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }

      const { username, password } = req.body;
      const jwtSecret = process.env.JWT_SECRET;

      if (!jwtSecret) {
        logger.error("JWT_SECRET env var is not configured.");
        return res.status(503).json({ error: "Authentication service is not configured." });
      }

      // Try every registered user in order
      let matchedUser = null;
      let matchedHash = null;

      for (const entry of USER_REGISTRY) {
        const envUser = process.env[entry.usernameEnv] || entry.hardcodedUsername;
        // Use hardcodedHash as fallback when env var is mangled by Docker Compose dollar-sign expansion
        const envHash = (process.env[entry.passwordHashEnv]?.length >= 60)
          ? process.env[entry.passwordHashEnv]
          : (entry.hardcodedHash || null);
        if (!envUser || !envHash) continue;
        if (username === envUser) {
          matchedUser = entry;
          matchedHash = envHash;
          break;
        }
      }

      // Always run bcrypt — even on no match — to prevent timing attacks
      const hashToCheck = matchedHash || "$2b$12$invalidhashpaddingtomakeconstanttimecompare.X";
      const isPassword  = await bcrypt.compare(password, hashToCheck);

      if (!matchedUser || !isPassword) {
        logger.warn(`Failed login attempt for username: "${username}" from IP: ${req.ip}`);
        return res.status(401).json({ error: "Invalid credentials." });
      }

      const token = jwt.sign(
        { role: matchedUser.role, username },
        jwtSecret,
        { expiresIn: "2h", algorithm: "HS256" }
      );

      res.cookie("admin_token", token, buildCookieOptions());

      logger.info(`Login successful: "${username}" (role: ${matchedUser.role}) from IP: ${req.ip}`);
      return res.json({
        token,
        admin: { username, role: matchedUser.role },
        expiresIn: 7200,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /admin/logout ────────────────────────────────────────────────────────
router.post("/logout", (req, res) => {
  res.clearCookie("admin_token", buildCookieOptions());
  logger.info(`Logout from IP: ${req.ip}`);
  res.json({ success: true });
});

// ── GET /admin/me ─────────────────────────────────────────────────────────────
router.get("/me", requireQuotationAccess, (req, res) => {
  res.json({ admin: { username: req.admin.username, role: req.admin.role } });
});

export default router;
