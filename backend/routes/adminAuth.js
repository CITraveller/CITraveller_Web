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
// Credentials are read strictly from environment variables (never hardcoded).
// To avoid Docker Compose "$" expansion mangling bcrypt hashes ($2b$12$...),
// either load .env via docker-compose `env_file:` OR set the *_B64 variable
// containing the base64-encoded bcrypt hash.
//
//  Full admin      → ADMIN_USERNAME + ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD_HASH_B64)
//  Quotation user  → QUOTATION_USERNAME + QUOTATION_PASSWORD_HASH (or QUOTATION_PASSWORD_HASH_B64)
//  Coupon manager  → COUPON_MANAGER_USERNAME + COUPON_MANAGER_PASSWORD_HASH (or COUPON_MANAGER_PASSWORD_HASH_B64)
//
const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const DUMMY_BCRYPT_HASH = "$2b$12$invalidhashpaddingtomakeconstanttimecompare.X0000000000";

export const USER_REGISTRY = [
  {
    usernameEnv:        "ADMIN_USERNAME",
    passwordHashEnv:    "ADMIN_PASSWORD_HASH",
    passwordHashB64Env: "ADMIN_PASSWORD_HASH_B64",
    role:               "admin",
  },
  {
    usernameEnv:        "QUOTATION_USERNAME",
    passwordHashEnv:    "QUOTATION_PASSWORD_HASH",
    passwordHashB64Env: "QUOTATION_PASSWORD_HASH_B64",
    role:               "quotation_admin",
  },
  {
    usernameEnv:        "COUPON_MANAGER_USERNAME",
    passwordHashEnv:    "COUPON_MANAGER_PASSWORD_HASH",
    passwordHashB64Env: "COUPON_MANAGER_PASSWORD_HASH_B64",
    role:               "coupon_manager",
  },
];

export function resolvePasswordHash(entry, env = process.env) {
  const b64Raw = String(env[entry.passwordHashB64Env] || "").trim();
  if (b64Raw) {
    try {
      const decoded = Buffer.from(b64Raw, "base64").toString("utf8").trim();
      if (BCRYPT_HASH_RE.test(decoded)) return decoded;
    } catch {
      // fall through to invalid warning
    }
    logger.warn(`${entry.passwordHashB64Env} is set but does not decode to a valid bcrypt hash — role "${entry.role}" disabled.`);
    return null;
  }

  const raw = String(env[entry.passwordHashEnv] || "").trim();
  if (!raw) return null;
  if (BCRYPT_HASH_RE.test(raw)) return raw;

  logger.warn(`${entry.passwordHashEnv} is malformed (check Docker "$" escaping or use ${entry.passwordHashB64Env}) — role "${entry.role}" disabled.`);
  return null;
}

export function getConfiguredUsers(env = process.env) {
  const configured = [];
  for (const entry of USER_REGISTRY) {
    const username = String(env[entry.usernameEnv] || "").trim();
    const hash = resolvePasswordHash(entry, env);
    if (username && hash) {
      configured.push({ username, hash, role: entry.role });
    }
  }
  return configured;
}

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

      const configuredUsers = getConfiguredUsers(process.env);
      if (configuredUsers.length === 0) {
        logger.error("No valid admin credentials are configured in environment variables.");
        return res.status(503).json({ error: "Authentication service is not configured." });
      }

      const matched = configuredUsers.find((u) => u.username === username) || null;

      // Always run bcrypt — even on no match — to prevent timing attacks
      const isPassword = await bcrypt.compare(password, matched ? matched.hash : DUMMY_BCRYPT_HASH);

      if (!matched || !isPassword) {
        logger.warn(`Failed login attempt for username: "${username}" from IP: ${req.ip}`);
        return res.status(401).json({ error: "Invalid credentials." });
      }

      const matchedUser = matched;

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
