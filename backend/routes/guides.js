import express from "express";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadSingle, handleUpload } from "../utils/upload.js";
import { slugify } from "../utils/slug.js";
import { ensureUniqueSlug } from "../utils/uniqueSlug.js";
import DEFAULT_GUIDES from "../seo/defaultGuides.js";

const router = express.Router();

let schemaReadyPromise = null;

function parseJson(val, fallback) {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val !== "string") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function splitGuidePayload(guide) {
  const {
    id,
    slug,
    title,
    h1,
    metaTitle,
    meta_title,
    metaDescription,
    meta_description,
    intro,
    category,
    destinationName,
    destination_name,
    destinationSlug,
    destination_slug,
    coverImage,
    cover_image,
    coverImageAlt,
    cover_image_alt,
    author,
    datePublished,
    date_published,
    dateModified,
    date_modified,
    isPublished,
    is_published,
    created_at,
    updated_at,
    content_json,
    ...rest
  } = guide || {};

  const content =
    content_json && typeof content_json === "object"
      ? { ...content_json, ...rest }
      : { ...rest };

  const today = new Date().toISOString().slice(0, 10);

  return {
    slug: slug || "",
    title: title || h1 || "Travel Guide",
    h1: h1 || title || "Travel Guide",
    meta_title: meta_title || metaTitle || title || h1 || "Travel Guide | CITraveller",
    meta_description: meta_description || metaDescription || intro || "",
    intro: intro || "",
    category: category || "Travel Guide",
    destination_name: destination_name || destinationName || "",
    destination_slug: destination_slug || destinationSlug || "",
    cover_image: cover_image ?? coverImage ?? "",
    cover_image_alt: cover_image_alt ?? coverImageAlt ?? "",
    author: author || "CITraveller Editorial Team",
    date_published: date_published || datePublished || today,
    date_modified: date_modified || dateModified || today,
    is_published:
      is_published !== undefined
        ? Boolean(is_published)
        : isPublished !== undefined
          ? Boolean(isPublished)
          : true,
    content_json: content,
  };
}

function normalizeGuideRow(row) {
  if (!row) return null;
  const content = parseJson(row.content_json, {});
  return {
    ...content,
    id: row.id,
    slug: row.slug,
    title: row.title,
    h1: row.h1 || row.title,
    metaTitle: row.meta_title || row.title,
    metaDescription: row.meta_description || "",
    intro: row.intro || "",
    category: row.category || "Travel Guide",
    destinationName: row.destination_name || "",
    destinationSlug: row.destination_slug || "",
    coverImage: row.cover_image || "",
    coverImageAlt: row.cover_image_alt || "",
    author: row.author || "CITraveller Editorial Team",
    datePublished: row.date_published || "",
    dateModified: row.date_modified || "",
    isPublished: row.is_published !== false,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function ensureGuidesTable() {
  if (schemaReadyPromise) return schemaReadyPromise;
  schemaReadyPromise = (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS travel_guides (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        h1 VARCHAR(255),
        meta_title VARCHAR(255),
        meta_description TEXT,
        intro TEXT,
        category VARCHAR(100) DEFAULT 'Travel Guide',
        destination_name VARCHAR(120),
        destination_slug VARCHAR(120),
        cover_image TEXT,
        cover_image_alt VARCHAR(255),
        author VARCHAR(120) DEFAULT 'CITraveller Editorial Team',
        date_published VARCHAR(30),
        date_modified VARCHAR(30),
        is_published BOOLEAN NOT NULL DEFAULT true,
        content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS travel_guides_published_idx ON travel_guides(is_published, updated_at DESC)`
    );

    // Seed built-in guides only on first initialization (when table is empty)
    // so guides deleted by an admin stay deleted across restarts.
    const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM travel_guides`);
    if ((countRes.rows[0]?.total || 0) === 0) {
      for (const guide of DEFAULT_GUIDES) {
        const p = splitGuidePayload(guide);
        if (!p.slug) continue;
        await pool.query(
          `INSERT INTO travel_guides
           (slug, title, h1, meta_title, meta_description, intro, category,
            destination_name, destination_slug, cover_image, cover_image_alt,
            author, date_published, date_modified, is_published, content_json)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
           ON CONFLICT (slug) DO NOTHING`,
          [
            p.slug,
            p.title,
            p.h1,
            p.meta_title,
            p.meta_description,
            p.intro,
            p.category,
            p.destination_name,
            p.destination_slug,
            p.cover_image,
            p.cover_image_alt,
            p.author,
            p.date_published,
            p.date_modified,
            p.is_published,
            JSON.stringify(p.content_json),
          ]
        );
      }
    }
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });
  return schemaReadyPromise;
}

// =============================================================================
//  POST /upload-image  [ADMIN] — upload cover or itinerary day image
// =============================================================================
router.post("/upload-image", requireAdmin, handleUpload(uploadSingle), (req, res) => {
  if (!req.file?.filename) {
    return res.status(400).json({ error: "No image file uploaded." });
  }
  return res.status(201).json({
    filename: req.file.filename,
    url: `/uploads/${req.file.filename}`,
  });
});

// =============================================================================
//  GET /admin/all  [ADMIN] — list all guides including drafts
// =============================================================================
router.get("/admin/all", requireAdmin, async (_req, res, next) => {
  try {
    await ensureGuidesTable();
    const result = await pool.query(
      `SELECT * FROM travel_guides ORDER BY updated_at DESC, id DESC`
    );
    res.json({ data: result.rows.map(normalizeGuideRow) });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /  [PUBLIC] — list published guides
// =============================================================================
router.get("/", async (_req, res, next) => {
  try {
    await ensureGuidesTable();
    const result = await pool.query(
      `SELECT * FROM travel_guides WHERE is_published = true ORDER BY updated_at DESC, id DESC`
    );
    res.json({ data: result.rows.map(normalizeGuideRow) });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /:identifier  [PUBLIC] — fetch single guide by slug or numeric id
// =============================================================================
router.get("/:identifier", async (req, res, next) => {
  try {
    await ensureGuidesTable();
    const { identifier } = req.params;
    const isId = /^\d+$/.test(identifier);
    const result = await pool.query(
      `SELECT * FROM travel_guides WHERE ${isId ? "id" : "slug"} = $1 LIMIT 1`,
      [isId ? Number(identifier) : identifier]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Travel guide not found." });
    }
    res.json(normalizeGuideRow(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  POST /  [ADMIN] — create new travel guide
// =============================================================================
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    await ensureGuidesTable();
    const payload = splitGuidePayload(req.body);
    if (!payload.title || !payload.title.trim()) {
      return res.status(400).json({ error: "Guide title is required." });
    }
    const baseSlug = slugify(payload.slug || payload.h1 || payload.title);
    const uniqueSlug = await ensureUniqueSlug(pool, "travel_guides", baseSlug, null);

    const result = await pool.query(
      `INSERT INTO travel_guides
       (slug, title, h1, meta_title, meta_description, intro, category,
        destination_name, destination_slug, cover_image, cover_image_alt,
        author, date_published, date_modified, is_published, content_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING *`,
      [
        uniqueSlug,
        payload.title.trim(),
        payload.h1.trim(),
        payload.meta_title.trim(),
        payload.meta_description,
        payload.intro,
        payload.category,
        payload.destination_name,
        payload.destination_slug,
        payload.cover_image,
        payload.cover_image_alt,
        payload.author,
        payload.date_published,
        new Date().toISOString().slice(0, 10),
        payload.is_published,
        JSON.stringify(payload.content_json),
      ]
    );
    res.status(201).json(normalizeGuideRow(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  PUT /:id  [ADMIN] — update travel guide
// =============================================================================
router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    await ensureGuidesTable();
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: "Valid guide id is required." });
    }
    const payload = splitGuidePayload(req.body);
    if (!payload.title || !payload.title.trim()) {
      return res.status(400).json({ error: "Guide title is required." });
    }
    const baseSlug = slugify(payload.slug || payload.h1 || payload.title);
    const uniqueSlug = await ensureUniqueSlug(pool, "travel_guides", baseSlug, Number(id));

    const result = await pool.query(
      `UPDATE travel_guides
       SET slug=$1, title=$2, h1=$3, meta_title=$4, meta_description=$5,
           intro=$6, category=$7, destination_name=$8, destination_slug=$9,
           cover_image=$10, cover_image_alt=$11, author=$12,
           date_published=$13, date_modified=$14, is_published=$15,
           content_json=$16, updated_at=NOW()
       WHERE id=$17
       RETURNING *`,
      [
        uniqueSlug,
        payload.title.trim(),
        payload.h1.trim(),
        payload.meta_title.trim(),
        payload.meta_description,
        payload.intro,
        payload.category,
        payload.destination_name,
        payload.destination_slug,
        payload.cover_image,
        payload.cover_image_alt,
        payload.author,
        payload.date_published,
        new Date().toISOString().slice(0, 10),
        payload.is_published,
        JSON.stringify(payload.content_json),
        Number(id),
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Travel guide not found." });
    }
    res.json(normalizeGuideRow(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  PATCH /:id/status  [ADMIN] — quick Publish / Unpublish toggle
// =============================================================================
router.patch("/:id/status", requireAdmin, async (req, res, next) => {
  try {
    await ensureGuidesTable();
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: "Valid guide id is required." });
    }
    const nextPublished = Boolean(req.body?.isPublished ?? req.body?.is_published);
    const result = await pool.query(
      `UPDATE travel_guides
       SET is_published = $1, date_modified = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [nextPublished, new Date().toISOString().slice(0, 10), Number(id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Travel guide not found." });
    }
    res.json(normalizeGuideRow(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN] — delete travel guide
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await ensureGuidesTable();
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: "Valid guide id is required." });
    }
    const result = await pool.query(
      `DELETE FROM travel_guides WHERE id = $1 RETURNING id`,
      [Number(id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Travel guide not found." });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
