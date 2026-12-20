import express from "express";
import pool from "../config/db.js";
import fs from "fs";
import { requireAdmin } from "../middleware/auth.js";
import { uploadSingle, handleUpload } from "../utils/upload.js";
import { slugify } from "../utils/slug.js";
import logger from "../utils/logger.js";

const router = express.Router();

// ── Static fallback images ────────────────────────────────────────────────────
const categoryImages = {
  adventure: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
  "adventure tours": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
  family: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
  "family tours": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
  honeymoon: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
  luxury: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  "small group tours": "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80",
  "cultural tours": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
  "senior tours": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
  "wildlife tours": "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=80&sat=-30",
  "river cruises": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
  "walking & trekking": "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=800&q=80",
  "wildlife & nature": "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80",
};
const fallbackImage =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";

const titleCase = (v) =>
  v.split(" ").filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

async function ensureCategoryTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tour_categories (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(120) NOT NULL,
      slug       VARCHAR(140) NOT NULL UNIQUE,
      image_url  TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

async function uniqueSlug(name) {
  const base = slugify(name);
  let candidate = base || `category-${Date.now()}`;
  let suffix = 2;
  while (true) {
    const result = await pool.query(
      "SELECT id FROM tour_categories WHERE slug = $1 LIMIT 1",
      [candidate]
    );
    if (result.rows.length === 0) return candidate;
    candidate = `${base}-${suffix}`;
    suffix++;
  }
}

// =============================================================================
//  GET /  [PUBLIC]
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    await ensureCategoryTable();

    const counts = await pool.query(`
      SELECT LOWER(TRIM(category)) AS key,
             TRIM(category) AS name,
             COUNT(*)::int AS count
      FROM packages p
      CROSS JOIN LATERAL unnest(string_to_array(COALESCE(p.package_type,''),',')) AS category
      WHERE TRIM(category) <> ''
      GROUP BY LOWER(TRIM(category)), TRIM(category)
    `);
    const managed = await pool.query(
      `SELECT id, name, slug, image_url, created_at FROM tour_categories ORDER BY created_at DESC, name ASC`
    );

    const categories = new Map();
    counts.rows.forEach((c) => {
      const key = c.key;
      categories.set(key, {
        id:      key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        name:    titleCase(c.name),
        slug:    key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        tours:   `${c.count} Tours`,
        count:   c.count,
        image:   categoryImages[key] || fallbackImage,
        managed: false,
      });
    });
    managed.rows.forEach((c) => {
      const key      = c.name.trim().toLowerCase();
      const existing = categories.get(key);
      categories.set(key, {
        id:         c.id,
        name:       c.name,
        slug:       c.slug,
        tours:      `${existing?.count || 0} Tours`,
        count:      existing?.count || 0,
        image:      c.image_url || existing?.image || categoryImages[key] || fallbackImage,
        managed:    true,
        created_at: c.created_at,
      });
    });

    res.json(
      [...categories.values()].sort((a, b) => {
        if (a.managed !== b.managed) return a.managed ? -1 : 1;
        return (b.count || 0) - (a.count || 0) || a.name.localeCompare(b.name);
      })
    );
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  POST /  [ADMIN]
// =============================================================================
router.post("/", requireAdmin, handleUpload(uploadSingle), async (req, res, next) => {
  try {
    await ensureCategoryTable();
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ error: "Category name is required." });

    const existing = await pool.query(
      "SELECT id FROM tour_categories WHERE LOWER(name) = LOWER($1) LIMIT 1",
      [name]
    );
    if (existing.rows.length) return res.status(409).json({ error: "Category already exists." });

    const slug   = await uniqueSlug(name);
    const result = await pool.query(
      `INSERT INTO tour_categories (name, slug, image_url) VALUES ($1,$2,$3) RETURNING *`,
      [name, slug, req.file ? req.file.filename : null]
    );
    res.status(201).json({ ...result.rows[0], count: 0, tours: "0 Tours" });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await ensureCategoryTable();
    const { id } = req.params;
    if (!/^\d+$/.test(id)) return res.status(400).json({ error: "Valid category id is required." });

    const result = await pool.query(
      "DELETE FROM tour_categories WHERE id=$1 RETURNING image_url",
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Category not found." });

    const image = result.rows[0].image_url;
    if (image && !/^https?:\/\//i.test(image)) {
      fs.unlink(`uploads/${image}`, (err) => { if (err) logger.warn(`Failed to delete category image: ${image}`); });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
