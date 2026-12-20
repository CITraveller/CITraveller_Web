import express from "express";
import pool from "../config/db.js";
import { requireCouponAccess } from "../middleware/auth.js";
import logger from "../utils/logger.js";

const router = express.Router();

// ── Auto-migration (same lazy-create pattern used elsewhere in this codebase) ──
let _ensured = false;
async function ensureCouponsTable() {
  if (_ensured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS coupons (
      id              SERIAL PRIMARY KEY,
      code            TEXT UNIQUE NOT NULL,
      discount_type   TEXT NOT NULL DEFAULT 'percent',
      discount_value  NUMERIC NOT NULL,
      package_ids     INTEGER[] NOT NULL DEFAULT '{}',
      active          BOOLEAN NOT NULL DEFAULT true,
      expires_at      TIMESTAMP,
      usage_limit     INTEGER,
      used_count      INTEGER NOT NULL DEFAULT 0,
      created_at      TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS coupon_redemptions (
      id               SERIAL PRIMARY KEY,
      coupon_id        INTEGER NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
      code             TEXT NOT NULL,
      package_id       INTEGER,
      name             TEXT,
      phone            TEXT,
      email            TEXT,
      inquiry_id       INTEGER,
      discount_amount  NUMERIC,
      final_price      NUMERIC,
      created_at       TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  _ensured = true;
  logger.debug("coupons + coupon_redemptions tables ensured");
}

/**
 * Validates a coupon for a package and, if valid, atomically increments its
 * usage count and records who redeemed it. Called from the inquiries route
 * when a "Get Quote" submission includes a coupon code.
 *
 * Returns { code, discount_amount, final_price } on success, or null if the
 * coupon was missing/invalid/expired/exhausted/not-applicable — callers
 * should treat null as "silently skip", not as an error, so an inquiry
 * submission is never blocked by a coupon problem.
 */
export async function redeemCoupon({ code, package_id, name, phone, email, inquiry_id }) {
  await ensureCouponsTable();

  const normalizedCode = String(code || "").trim().toUpperCase();
  const packageId = parseInt(package_id, 10);
  if (!normalizedCode || !packageId) return null;

  const couponResult = await pool.query(`SELECT * FROM coupons WHERE UPPER(code) = $1`, [normalizedCode]);
  const coupon = couponResult.rows[0];
  if (!coupon) return null;
  if (!coupon.active) return null;
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return null;
  if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) return null;
  if (!Array.isArray(coupon.package_ids) || !coupon.package_ids.includes(packageId)) return null;

  const pkgResult = await pool.query("SELECT price, discount FROM packages WHERE id=$1", [packageId]);
  const pkg = pkgResult.rows[0];
  if (!pkg) return null;

  const basePrice = Number(pkg.discount) > 0
    ? Math.round(Number(pkg.price) * (1 - Number(pkg.discount) / 100))
    : Number(pkg.price || 0);
  const discountAmount = coupon.discount_type === "flat"
    ? Math.min(Number(coupon.discount_value), basePrice)
    : Math.round(basePrice * (Number(coupon.discount_value) / 100));
  const finalPrice = Math.max(0, basePrice - discountAmount);

  // Atomic re-check + increment to avoid a race condition blowing past usage_limit
  const consume = await pool.query(
    `UPDATE coupons SET used_count = used_count + 1
     WHERE id = $1 AND active = true
       AND (expires_at IS NULL OR expires_at > NOW())
       AND (usage_limit IS NULL OR used_count < usage_limit)
       AND $2 = ANY(package_ids)
     RETURNING *`,
    [coupon.id, packageId]
  );
  if (consume.rows.length === 0) return null;

  await pool.query(
    `INSERT INTO coupon_redemptions
       (coupon_id, code, package_id, name, phone, email, inquiry_id, discount_amount, final_price)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [coupon.id, coupon.code, packageId, name || null, phone || null, email || null, inquiry_id || null, discountAmount, finalPrice]
  );

  return { code: coupon.code, discount_amount: discountAmount, final_price: finalPrice };
}

function normalizePackageIds(raw) {
  const values = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return [...new Set(
    values.map((v) => parseInt(v, 10)).filter((v) => Number.isInteger(v) && v > 0)
  )];
}

function validateCouponPayload(body) {
  const code = String(body.code || "").trim().toUpperCase();
  const discount_type = body.discount_type === "flat" ? "flat" : "percent";
  const discount_value = Number(body.discount_value);
  const package_ids = normalizePackageIds(body.package_ids);
  const active = body.active !== false && body.active !== "false";
  const expires_at = body.expires_at || null;
  const usage_limit = body.usage_limit ? parseInt(body.usage_limit, 10) : null;

  if (!code) return { error: "Coupon code is required." };
  if (!discount_value || discount_value <= 0) return { error: "A valid discount value is required." };
  if (discount_type === "percent" && discount_value > 100) {
    return { error: "Percentage discount cannot exceed 100." };
  }
  if (package_ids.length === 0) return { error: "Select at least one package for this coupon." };

  return { code, discount_type, discount_value, package_ids, active, expires_at, usage_limit };
}

// =============================================================================
//  GET /  — List all coupons  [ADMIN]
// =============================================================================
router.get("/", requireCouponAccess, async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const result = await pool.query(`SELECT * FROM coupons ORDER BY id DESC`);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  POST /  — Create coupon  [ADMIN]
// =============================================================================
router.post("/", requireCouponAccess, async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const parsed = validateCouponPayload(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const { code, discount_type, discount_value, package_ids, active, expires_at, usage_limit } = parsed;
    const result = await pool.query(
      `INSERT INTO coupons (code, discount_type, discount_value, package_ids, active, expires_at, usage_limit)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [code, discount_type, discount_value, package_ids, active, expires_at, usage_limit]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "This coupon code already exists." });
    next(err);
  }
});

// =============================================================================
//  PUT /:id  — Update coupon  [ADMIN]
// =============================================================================
router.put("/:id", requireCouponAccess, async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: "Valid coupon id is required." });

    const parsed = validateCouponPayload(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const { code, discount_type, discount_value, package_ids, active, expires_at, usage_limit } = parsed;
    const result = await pool.query(
      `UPDATE coupons
       SET code=$1, discount_type=$2, discount_value=$3, package_ids=$4,
           active=$5, expires_at=$6, usage_limit=$7
       WHERE id=$8 RETURNING *`,
      [code, discount_type, discount_value, package_ids, active, expires_at, usage_limit, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Coupon not found." });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "This coupon code already exists." });
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireCouponAccess, async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: "Valid coupon id is required." });

    const result = await pool.query("DELETE FROM coupons WHERE id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Coupon not found." });
    res.json({ message: "Coupon deleted successfully.", deleted: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /package/:packageId  — Is a coupon available for this package?  [PUBLIC]
//  Does NOT leak the coupon code — only whether the "Have a coupon?" UI
//  should be shown for this package.
// =============================================================================
router.get("/package/:packageId", async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const packageId = parseInt(req.params.packageId, 10);
    if (!packageId) return res.status(400).json({ error: "Invalid package id." });

    const result = await pool.query(
      `SELECT 1 FROM coupons
       WHERE active = true
         AND $1 = ANY(package_ids)
         AND (expires_at IS NULL OR expires_at > NOW())
         AND (usage_limit IS NULL OR used_count < usage_limit)
       LIMIT 1`,
      [packageId]
    );
    res.json({ available: result.rows.length > 0 });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  POST /apply  — Validate + apply a coupon to a package  [PUBLIC]
//  Body: { code, package_id }
// =============================================================================
router.post("/apply", async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const code = String(req.body.code || "").trim().toUpperCase();
    const packageId = parseInt(req.body.package_id, 10);

    if (!code) return res.status(400).json({ error: "Please enter a coupon code." });
    if (!packageId) return res.status(400).json({ error: "Valid package id is required." });

    const couponResult = await pool.query(`SELECT * FROM coupons WHERE UPPER(code) = $1`, [code]);
    const coupon = couponResult.rows[0];
    if (!coupon) return res.status(404).json({ error: "Invalid coupon code." });
    if (!coupon.active) return res.status(400).json({ error: "This coupon is no longer active." });
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return res.status(400).json({ error: "This coupon has expired." });
    }
    if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
      return res.status(400).json({ error: "This coupon has reached its usage limit." });
    }
    if (!Array.isArray(coupon.package_ids) || !coupon.package_ids.includes(packageId)) {
      return res.status(400).json({ error: "This coupon is not valid for this package." });
    }

    const pkgResult = await pool.query("SELECT price, discount FROM packages WHERE id=$1", [packageId]);
    if (pkgResult.rows.length === 0) return res.status(404).json({ error: "Package not found." });
    const pkg = pkgResult.rows[0];

    const basePrice = Number(pkg.discount) > 0
      ? Math.round(Number(pkg.price) * (1 - Number(pkg.discount) / 100))
      : Number(pkg.price || 0);

    const discountAmount = coupon.discount_type === "flat"
      ? Math.min(Number(coupon.discount_value), basePrice)
      : Math.round(basePrice * (Number(coupon.discount_value) / 100));

    const finalPrice = Math.max(0, basePrice - discountAmount);

    // This endpoint only previews the discount — it does NOT increment usage
    // or record a redemption. That happens when the customer actually submits
    // the "Get Quote" form with this code, via redeemCoupon() in inquiries.js.
    res.json({
      valid: true,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: Number(coupon.discount_value),
      discount_amount: discountAmount,
      base_price: basePrice,
      final_price: finalPrice,
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /:id/redemptions  — Who has used this coupon  [ADMIN]
// =============================================================================
router.get("/:id/redemptions", requireCouponAccess, async (req, res, next) => {
  try {
    await ensureCouponsTable();
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: "Valid coupon id is required." });

    const result = await pool.query(
      `SELECT r.*, p.title AS package_title
       FROM coupon_redemptions r
       LEFT JOIN packages p ON r.package_id = p.id
       WHERE r.coupon_id = $1
       ORDER BY r.created_at DESC`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
