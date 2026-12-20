import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import logger from "../utils/logger.js";
import { redeemCoupon } from "./coupons.js";

const router = express.Router();

// ── Lazy column migration (same pattern used in packages.js) ────────────────
let _colsEnsured = false;
async function ensureInquiryColumns() {
  if (_colsEnsured) return;
  await pool.query(`ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS coupon_code TEXT`);
  _colsEnsured = true;
}

// ── Validation rules ──────────────────────────────────────────────────────────
const submitInquiryRules = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required.")
    .isLength({ max: 150 }).withMessage("Name too long."),
  body("phone")
    .trim()
    .notEmpty().withMessage("Phone is required.")
    .isLength({ max: 30 }).withMessage("Phone too long.")
    .matches(/^[+\d\s\-()]+$/).withMessage("Invalid phone number format."),
  body("email")
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage("Invalid email format.")
    .normalizeEmail()
    .isLength({ max: 150 }),
  body("destination").optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
  body("package_id").optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage("Invalid package_id."),
  body("travel_date").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
  body("travellers").optional({ checkFalsy: true }).isInt({ min: 1, max: 500 }),
  body("budget").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
  body("message").optional({ checkFalsy: true }).trim().isLength({ max: 2000 }),
  body("coupon_code").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
];

// =============================================================================
//  POST /  [PUBLIC]
// =============================================================================
router.post("/", submitInquiryRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  try {
    const { name, phone, email, destination, package_id, travel_date, travellers, budget, message, coupon_code } = req.body;

    await ensureInquiryColumns();

    const result = await pool.query(
      `INSERT INTO inquiries
         (name, phone, email, destination, package_id, travel_date, travellers, budget, message, coupon_code, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'new') RETURNING *`,
      [
        name, phone,
        email       || null,
        destination || null,
        package_id  || null,
        travel_date || null,
        travellers  || 1,
        budget      || null,
        message     || null,
        coupon_code || null,
      ]
    );

    let redemption = null;
    if (coupon_code && package_id) {
      redemption = await redeemCoupon({
        code: coupon_code,
        package_id,
        name,
        phone,
        email,
        inquiry_id: result.rows[0].id,
      }).catch((err) => {
        logger.warn(`Coupon redemption failed for inquiry ${result.rows[0].id}: ${err.message}`);
        return null;
      });
    }

    res.status(201).json({ success: true, inquiry: result.rows[0], coupon: redemption });
  } catch (err) {
    logger.error(`Inquiry submit error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  GET /stats  [ADMIN]  — BEFORE /:id to avoid route collision
// =============================================================================
router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status='new')       AS new_leads,
        COUNT(*) FILTER (WHERE status='contacted') AS contacted,
        COUNT(*) FILTER (WHERE status='converted') AS converted
      FROM inquiries
    `);
    res.json(result.rows[0]);
  } catch (err) {
    logger.error(`Inquiry stats error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  GET /  [ADMIN]
// =============================================================================
router.get("/", requireAdmin, async (req, res) => {
  try {
    const { search, status } = req.query;

    let sql = `
      SELECT i.*, p.title AS package_title
      FROM inquiries i
      LEFT JOIN packages p ON i.package_id = p.id
      WHERE 1=1
    `;
    const values = [];
    let idx = 1;

    if (search) {
      sql += ` AND (
        LOWER(i.name) LIKE $${idx}
        OR i.phone LIKE $${idx}
        OR LOWER(COALESCE(i.email,'')) LIKE $${idx}
        OR LOWER(COALESCE(i.message,'')) LIKE $${idx}
      )`;
      values.push(`%${String(search).toLowerCase().slice(0, 100)}%`);
      idx++;
    }

    const validStatuses = ["new", "contacted", "converted", "closed"];
    if (status && status !== "all" && validStatuses.includes(status)) {
      sql += ` AND i.status = $${idx}`;
      values.push(status);
      idx++;
    }

    sql += " ORDER BY i.created_at DESC";
    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (err) {
    logger.error(`Inquiry list error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  PUT /:id/status  [ADMIN]
// =============================================================================
router.put("/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid inquiry id." });

    const { status } = req.body;
    const validStatuses = ["new", "contacted", "converted", "closed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value." });
    }

    await pool.query("UPDATE inquiries SET status=$1 WHERE id=$2", [status, id]);
    res.json({ success: true });
  } catch (err) {
    logger.error(`Inquiry status update error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid inquiry id." });

    await pool.query("DELETE FROM inquiries WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) {
    logger.error(`Inquiry delete error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
