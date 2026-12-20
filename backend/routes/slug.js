import express from "express";
import pool from "../config/db.js";
import { slugify } from "../utils/slug.js";

const router = express.Router();

async function ensurePromoTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS promo_pages (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'draft',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
    )
  `);
}

function parseExcludeId(value) {
  if (value === undefined || value === "" || value === null) return null;
  const id = parseInt(value, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * GET /api/slug/check?type=package|destination|promo&slug=...&excludeId=...
 */
router.get("/check", async (req, res, next) => {
  try {
    if (String(req.query.type || "").toLowerCase() === "promo") {
      await ensurePromoTable();
    }
    const type = String(req.query.type || "").toLowerCase();
    const rawSlug = String(req.query.slug || "").trim();
    const excludeId = parseExcludeId(req.query.excludeId);

    if (!["package", "destination", "promo"].includes(type)) {
      return res.status(400).json({ error: "type must be package, destination, or promo." });
    }

    const slug = slugify(rawSlug);
    if (!slug) {
      return res.json({
        slug: "",
        available: false,
        reason: "invalid",
        message: "Enter a valid URL slug (letters, numbers, hyphens).",
        suggestion: null,
      });
    }

    const table =
      type === "package" ? "packages" : type === "destination" ? "destinations" : "promo_pages";

    const result = await pool.query(
      `SELECT id FROM ${table} WHERE slug = $1 AND ($2::int IS NULL OR id <> $2::int) LIMIT 1`,
      [slug, excludeId]
    );

    if (result.rows.length === 0) {
      return res.json({
        slug,
        available: true,
        reason: "available",
        message: "This URL is available.",
        suggestion: null,
      });
    }

    let suggestion = slug;
    let suffix = 2;
    while (suffix < 100) {
      const candidate = `${slug}-${suffix}`;
      const check = await pool.query(
        `SELECT id FROM ${table} WHERE slug = $1 AND ($2::int IS NULL OR id <> $2::int) LIMIT 1`,
        [candidate, excludeId]
      );
      if (check.rows.length === 0) {
        suggestion = candidate;
        break;
      }
      suffix++;
    }

    return res.json({
      slug,
      available: false,
      reason: "taken",
      message: "This URL is already in use.",
      suggestion,
      conflictingId: result.rows[0].id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
