import express from "express";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import logger from "../utils/logger.js";
import { slugify } from "../utils/slug.js";
import { ensureUniqueSlug } from "../utils/uniqueSlug.js";

const router = express.Router();
const LEGACY_TS_SUFFIX = /-(\d{10,14})$/;

let blogSlugsCleaned = false;

export async function ensureCleanBlogSlugs() {
  if (blogSlugsCleaned) return;
  try {
    const { rows } = await pool.query(
      `SELECT id, slug FROM blogs WHERE slug ~ '-[0-9]{10,14}$'`
    );
    for (const row of rows) {
      const stripped = String(row.slug || "").replace(LEGACY_TS_SUFFIX, "").trim();
      if (!stripped) continue;
      const cleanSlug = await ensureUniqueSlug(pool, "blogs", stripped, row.id);
      await pool.query(`UPDATE blogs SET slug = $1, updated_at = NOW() WHERE id = $2`, [cleanSlug, row.id]);
      logger.info(`Cleaned legacy blog slug: ${row.slug} -> ${cleanSlug}`);
    }
    blogSlugsCleaned = true;
  } catch (err) {
    logger.warn(`ensureCleanBlogSlugs skipped: ${err.message}`);
  }
}

// ── GET /api/blogs  [PUBLIC] ──────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    await ensureCleanBlogSlugs();
    const { category, search } = req.query;
    let query = `SELECT id, title, description, category, tags, author, read_time, status, image, created_at, updated_at, slug FROM blogs`;
    const params = [];
    const conditions = [];

    // public only sees published unless admin queries explicitly
    conditions.push(`status = 'published'`);

    if (category && category !== "All") {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length} OR author ILIKE $${params.length})`);
    }
    if (conditions.length) query += " WHERE " + conditions.join(" AND ");
    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, params);
    res.json({ success: true, blogs: result.rows });
  } catch (err) {
    logger.error("GET /api/blogs error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch blogs." });
  }
});

// ── GET /api/blogs/admin  [ADMIN — includes drafts] ──────────────────────────
router.get("/admin", requireAdmin, async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let query = `SELECT id, title, description, category, tags, author, read_time, status, image, created_at, updated_at, slug FROM blogs`;
    const params = [];
    const conditions = [];

    if (status && status !== "All") {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }
    if (category && category !== "All") {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length} OR author ILIKE $${params.length})`);
    }
    if (conditions.length) query += " WHERE " + conditions.join(" AND ");
    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, params);
    res.json({ success: true, blogs: result.rows });
  } catch (err) {
    logger.error("GET /api/blogs/admin error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch blogs." });
  }
});

// ── GET /api/blogs/:slug  [PUBLIC] ──────────────────────────────────────────────
router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const isNumeric = /^\d+$/.test(slug);
    const query = isNumeric
      ? "SELECT * FROM blogs WHERE id = $1 AND status = 'published'"
      : "SELECT * FROM blogs WHERE slug = $1 AND status = 'published'";
    let result = await pool.query(query, [slug]);

    // Legacy unix-timestamp slug redirect support (e.g. my-post-1782561522747 -> my-post)
    if (!result.rows.length && !isNumeric && LEGACY_TS_SUFFIX.test(slug)) {
      const cleanSlug = slug.replace(LEGACY_TS_SUFFIX, "");
      const fallback = await pool.query(
        "SELECT * FROM blogs WHERE slug = $1 AND status = 'published'",
        [cleanSlug]
      );
      if (fallback.rows.length) {
        return res.json({ success: true, blog: fallback.rows[0], redirectSlug: fallback.rows[0].slug });
      }
    }

    if (!result.rows.length) return res.status(404).json({ success: false, message: "Blog not found." });
    res.json({ success: true, blog: result.rows[0] });
  } catch (err) {
    logger.error("GET /api/blogs/:slug error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch blog." });
  }
});

// ── POST /api/blogs  [ADMIN] ──────────────────────────────────────────────────
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { title, content, image, description, category, tags, author, read_time, status } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: "Title is required." });

    const baseSlug = slugify(title.trim()) || "travel-blog";
    const cleanSlug = await ensureUniqueSlug("blogs", baseSlug);
    const result = await pool.query(
      `INSERT INTO blogs (title, content, image, description, category, tags, author, read_time, status, slug)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id, slug`,
      [title.trim(), content || "", image || "", description || "", category || "", tags || "", author || "", read_time || "", status || "published", cleanSlug]
    );
    res.status(201).json({ success: true, id: result.rows[0].id, slug: result.rows[0].slug });
  } catch (err) {
    logger.error("POST /api/blogs error:", err);
    res.status(500).json({ success: false, message: "Failed to create blog." });
  }
});

// ── PUT /api/blogs/:id  [ADMIN] ───────────────────────────────────────────────
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { title, content, image, description, category, tags, author, read_time, status } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: "Title is required." });

    const result = await pool.query(
      `UPDATE blogs SET title=$1, content=$2, image=$3, description=$4, category=$5, tags=$6,
       author=$7, read_time=$8, status=$9, updated_at=NOW() WHERE id=$10 RETURNING id`,
      [title.trim(), content || "", image || "", description || "", category || "", tags || "", author || "", read_time || "", status || "published", req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Blog not found." });
    res.json({ success: true });
  } catch (err) {
    logger.error("PUT /api/blogs/:id error:", err);
    res.status(500).json({ success: false, message: "Failed to update blog." });
  }
});

// ── DELETE /api/blogs/:id  [ADMIN] ────────────────────────────────────────────
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM blogs WHERE id = $1 RETURNING id", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Blog not found." });
    res.json({ success: true });
  } catch (err) {
    logger.error("DELETE /api/blogs/:id error:", err);
    res.status(500).json({ success: false, message: "Failed to delete blog." });
  }
});

export default router;
