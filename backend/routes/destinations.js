import express from "express";
import pool from "../config/db.js";
import fs from "fs";
import { requireAdmin } from "../middleware/auth.js";
import { uploadDestinationAssets, uploadSingle, handleUpload } from "../utils/upload.js";
import { slugify } from "../utils/slug.js";
import { ensureUniqueSlug } from "../utils/uniqueSlug.js";
import logger from "../utils/logger.js";

const router = express.Router();

const get = (val) => (Array.isArray(val) ? val[0] : val);

// ── Helpers ───────────────────────────────────────────────────────────────────
const safeJSON = (value, fallback = "[]") => {
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value || fallback); }
  catch { return JSON.parse(fallback); }
};

const parseJSON = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); }
  catch { return fallback; }
};

const boolValue = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  return ["true", "1", "yes", "on"].includes(String(value).toLowerCase());
};

const destinationPackageSections = ["trending", "bestseller", "honeymoon", "family"];

function numericOrNull(value) {
  if (value === undefined || value === null || value === "") return null;
  const cleaned = String(value).replace(/[^\d.]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

const firstFileName = (req, field) => {
  const files = req.files?.[field];
  return Array.isArray(files) && files[0] ? files[0].filename : null;
};

const galleryFileNames = (req) =>
  (Array.isArray(req.files?.gallery_images) ? req.files.gallery_images : []).map((file) => file.filename);

function normalizeJsonArray(value) {
  const parsed = parseJSON(value, []);
  return Array.isArray(parsed) ? parsed : [];
}

function buildHeroSlides(body, req) {
  const existing = normalizeJsonArray(body.hero_slides);
  return [0, 1, 2]
    .map((index) => {
      const uploaded = firstFileName(req, `hero_slide_${index}`);
      const current = existing[index] || {};
      const src = uploaded || current.src || "";
      return {
        src,
        pos: current.pos || "50% 40%",
        label: current.label || `Slide ${index + 1}`,
      };
    })
    .filter((slide) => slide.src);
}

async function ensureDestinationColumns() {
  await pool.query(`ALTER TABLE packages ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}'`);
  await pool.query(`ALTER TABLE packages ADD COLUMN IF NOT EXISTS destination_ids INTEGER[] DEFAULT '{}'`);
  await pool.query(`
    UPDATE packages SET destination_ids = ARRAY[destination_id]
    WHERE destination_id IS NOT NULL AND COALESCE(array_length(destination_ids, 1), 0) = 0
  `);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS slug VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS meta_description TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS seo_keywords TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS canonical_url TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_title VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_eyebrow TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_headline_price VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_subtitle TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_trust_lines JSONB NOT NULL DEFAULT '[]'::jsonb`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_slides JSONB NOT NULL DEFAULT '[]'::jsonb`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_image TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS mobile_hero_image TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_cta_text VARCHAR(120)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_cta_link TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS hero_image_alt VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS sticky_label VARCHAR(120)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS sticky_price VARCHAR(120)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS wa_message TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS seo_content_enabled BOOLEAN DEFAULT false`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS seo_content_title VARCHAR(255)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS seo_content_body TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS gallery_enabled BOOLEAN DEFAULT false`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS starting_price NUMERIC(12,2)`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS sub_destinations_intro TEXT`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS sub_destinations JSONB NOT NULL DEFAULT '[]'::jsonb`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS travel_categories JSONB NOT NULL DEFAULT '[]'::jsonb`);
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS guide_sections JSONB NOT NULL DEFAULT '[]'::jsonb`);

  // NEW: destination_type column with auto-migration for existing records
  await pool.query(`ALTER TABLE destinations ADD COLUMN IF NOT EXISTS destination_type VARCHAR(20) DEFAULT 'International'`);
  await pool.query(`
    UPDATE destinations
    SET destination_type = CASE
      WHEN LOWER(TRIM(country)) = 'india' THEN 'Domestic'
      ELSE 'International'
    END
    WHERE destination_type IS NULL OR destination_type = 'International'
      AND (LOWER(TRIM(country)) = 'india')
  `);

  await pool.query(`
    WITH generated AS (
      SELECT id,
        LOWER(REGEXP_REPLACE(REGEXP_REPLACE(TRIM(name),'&',' and ','g'),'[^a-zA-Z0-9]+',' -','g')) AS base_slug,
        ROW_NUMBER() OVER (
          PARTITION BY LOWER(REGEXP_REPLACE(REGEXP_REPLACE(TRIM(name),'&',' and ','g'),'[^a-zA-Z0-9]+',' -','g'))
          ORDER BY id
        ) AS duplicate_index
      FROM destinations
    )
    UPDATE destinations d
    SET slug = CASE
      WHEN generated.duplicate_index = 1 THEN generated.base_slug
      ELSE generated.base_slug || '-' || d.id
    END
    FROM generated
    WHERE d.id = generated.id
      AND (d.slug IS NULL OR d.slug = '' OR d.slug = generated.base_slug || '-' || d.id)
  `);
  await pool.query(
    `CREATE UNIQUE INDEX IF NOT EXISTS destinations_slug_unique ON destinations(slug) WHERE slug IS NOT NULL`
  );

  await pool.query(`
    CREATE TABLE IF NOT EXISTS destination_package_sections (
      id SERIAL PRIMARY KEY,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      section_type VARCHAR(40) NOT NULL,
      package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW(),
      CONSTRAINT destination_package_sections_type_check
        CHECK (section_type IN ('trending','bestseller','honeymoon','family'))
    )
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS destination_package_sections_unique
    ON destination_package_sections(destination_id, section_type, package_id)
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS destination_package_sections_destination_idx ON destination_package_sections(destination_id)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS destination_package_sections_package_idx ON destination_package_sections(package_id)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS destination_package_sections_order_idx ON destination_package_sections(destination_id, section_type, sort_order)`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS destination_faqs (
      id SERIAL PRIMARY KEY,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      question TEXT NOT NULL,
      answer TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS destination_faqs_destination_idx ON destination_faqs(destination_id, sort_order)`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS destination_gallery_images (
      id SERIAL PRIMARY KEY,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      image_path TEXT NOT NULL,
      alt_text VARCHAR(255),
      caption TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS destination_gallery_images_destination_idx ON destination_gallery_images(destination_id, sort_order)`);
}

async function uniqueSlug(name, id = null) {
  const base = slugify(name);
  let candidate = base || `destination-${Date.now()}`;
  let suffix = 2;
  while (true) {
    const result = await pool.query(
      `SELECT id FROM destinations WHERE slug = $1 AND ($2::int IS NULL OR id <> $2::int) LIMIT 1`,
      [candidate, id]
    );
    if (result.rows.length === 0) return candidate;
    candidate = `${base}-${suffix}`;
    suffix++;
  }
}

function normalizeDestination(d) {
  if (!d) return d;
  return {
    ...d,
    slug:             d.slug || slugify(d.name),
    meta_title:       d.meta_title || `${d.name} Tour Packages`,
    meta_description: d.meta_description || d.description ||
      `Explore ${d.name} tour packages, itineraries, prices, and travel tips.`,
    destination_type: d.destination_type || "International",
    starting_price: d.starting_price === null || d.starting_price === undefined ? null : Number(d.starting_price),
    seo_keywords: d.seo_keywords || "",
    canonical_url: d.canonical_url || "",
    hero_title: d.hero_title || d.name,
    hero_eyebrow: d.hero_eyebrow || "",
    hero_headline_price: d.hero_headline_price || "",
    hero_subtitle: d.hero_subtitle || d.description || "",
    hero_trust_lines: safeJSON(d.hero_trust_lines),
    hero_slides: safeJSON(d.hero_slides),
    hero_image: d.hero_image || d.image_url,
    mobile_hero_image: d.mobile_hero_image || "",
    hero_cta_text: d.hero_cta_text || "Get Quote",
    hero_cta_link: d.hero_cta_link || "",
    hero_image_alt: d.hero_image_alt || `${d.name} tour packages`,
    sticky_label: d.sticky_label || `${d.name} from`,
    sticky_price: d.sticky_price || d.hero_headline_price?.replace(/^Starting @\s*/i, "") || "",
    wa_message: d.wa_message || `Hi CITraveller! I'm interested in ${d.name} tour packages.`,
    seo_content_enabled: Boolean(d.seo_content_enabled),
    seo_content_title: d.seo_content_title || `About ${d.name} Tour Packages`,
    seo_content_body: d.seo_content_body || d.about_description || "",
    gallery_enabled: Boolean(d.gallery_enabled),
    sub_destinations_intro: d.sub_destinations_intro || "",
    sub_destinations: safeJSON(d.sub_destinations),
    travel_categories: safeJSON(d.travel_categories),
    guide_sections: safeJSON(d.guide_sections),
    attractions: safeJSON(d.attractions),
    tips:         safeJSON(d.tips),
  };
}

async function fetchDestinationExtras(destinationId) {
  const sections = Object.fromEntries(destinationPackageSections.map((key) => [key, []]));
  const sectionResult = await pool.query(
    `SELECT dps.section_type, dps.sort_order, dps.is_active AS assignment_active,
            p.*,
            COALESCE(
              (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
               FROM destinations dd
               WHERE dd.id = ANY(CASE WHEN COALESCE(array_length(p.destination_ids, 1), 0) > 0 THEN p.destination_ids ELSE ARRAY[p.destination_id] END)),
              d.name
            ) AS destination,
            COALESCE(AVG(r.rating), 0) AS calculated_rating,
            COUNT(r.id) AS review_count
     FROM destination_package_sections dps
     JOIN packages p ON p.id = dps.package_id
     LEFT JOIN destinations d ON p.destination_id = d.id
     LEFT JOIN reviews r ON p.id = r.package_id
     WHERE dps.destination_id = $1
     GROUP BY dps.section_type, dps.sort_order, dps.is_active, p.id, d.name
     ORDER BY dps.section_type, dps.sort_order ASC, p.id DESC`,
    [destinationId]
  );

  sectionResult.rows.forEach((row) => {
    const { section_type, sort_order, assignment_active, ...pkg } = row;
    if (sections[section_type]) {
      sections[section_type].push({
        ...pkg,
        sort_order,
        assignment_active,
        images: Array.isArray(pkg.images) && pkg.images.length ? pkg.images.filter(Boolean) : [pkg.image].filter(Boolean),
      });
    }
  });

  const faqResult = await pool.query(
    `SELECT id, question, answer, sort_order, is_active
     FROM destination_faqs
     WHERE destination_id = $1
     ORDER BY sort_order ASC, id ASC`,
    [destinationId]
  );
  const galleryResult = await pool.query(
    `SELECT id, image_path, alt_text, caption, sort_order, is_active
     FROM destination_gallery_images
     WHERE destination_id = $1
     ORDER BY sort_order ASC, id ASC`,
    [destinationId]
  );

  return { package_sections: sections, faqs: faqResult.rows, gallery: galleryResult.rows };
}

async function syncDestinationExtras(client, destinationId, body, req) {
  const packageSections = parseJSON(body.package_sections, null);
  if (packageSections && typeof packageSections === "object") {
    await client.query(`DELETE FROM destination_package_sections WHERE destination_id = $1`, [destinationId]);
    for (const sectionType of destinationPackageSections) {
      const raw = packageSections[sectionType];
      const section = Array.isArray(raw) ? { enabled: true, packages: raw } : raw || {};
      const enabled = boolValue(section.enabled, true);
      const ids = Array.isArray(section.packages) ? section.packages : [];
      const uniqueIds = [...new Set(ids.map((id) => parseInt(id, 10)).filter((id) => Number.isInteger(id) && id > 0))];
      for (let index = 0; index < uniqueIds.length; index++) {
        await client.query(
          `INSERT INTO destination_package_sections
           (destination_id, section_type, package_id, sort_order, is_active)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (destination_id, section_type, package_id)
           DO UPDATE SET sort_order = EXCLUDED.sort_order, is_active = EXCLUDED.is_active, updated_at = NOW()`,
          [destinationId, sectionType, uniqueIds[index], index, enabled]
        );
      }
    }
  }

  const faqs = parseJSON(body.faqs, null);
  if (Array.isArray(faqs)) {
    await client.query(`DELETE FROM destination_faqs WHERE destination_id = $1`, [destinationId]);
    for (let index = 0; index < faqs.length; index++) {
      const faq = faqs[index] || {};
      const question = String(faq.question || "").trim();
      const answer = String(faq.answer || "").trim();
      if (!question || !answer) continue;
      await client.query(
        `INSERT INTO destination_faqs (destination_id, question, answer, sort_order, is_active)
         VALUES ($1,$2,$3,$4,$5)`,
        [destinationId, question, answer, index, boolValue(faq.is_active, true)]
      );
    }
  }

  const existingGallery = parseJSON(body.gallery, null);
  if (Array.isArray(existingGallery)) {
    await client.query(`DELETE FROM destination_gallery_images WHERE destination_id = $1`, [destinationId]);
    for (let index = 0; index < existingGallery.length; index++) {
      const image = existingGallery[index] || {};
      if (!image.image_path) continue;
      await client.query(
        `INSERT INTO destination_gallery_images
         (destination_id, image_path, alt_text, caption, sort_order, is_active)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          destinationId,
          image.image_path,
          image.alt_text || "",
          image.caption || "",
          index,
          boolValue(image.is_active, true),
        ]
      );
    }
  }

  const uploadedGallery = galleryFileNames(req);
  if (uploadedGallery.length) {
    const maxOrderResult = await client.query(
      `SELECT COALESCE(MAX(sort_order), -1)::int AS max_order FROM destination_gallery_images WHERE destination_id = $1`,
      [destinationId]
    );
    const altTexts = parseJSON(body.gallery_alt_texts, []);
    const captions = parseJSON(body.gallery_captions, []);
    let sortOrder = maxOrderResult.rows[0].max_order + 1;
    for (let index = 0; index < uploadedGallery.length; index++) {
      await client.query(
        `INSERT INTO destination_gallery_images
         (destination_id, image_path, alt_text, caption, sort_order, is_active)
         VALUES ($1,$2,$3,$4,$5,true)`,
        [destinationId, uploadedGallery[index], altTexts[index] || "", captions[index] || "", sortOrder++]
      );
    }
  }
}

function validateId(id, res) {
  if (!/^\d+$/.test(id)) {
    res.status(400).json({ error: "Valid destination id is required." });
    return false;
  }
  return true;
}

// =============================================================================
//  POST /upload-image  [ADMIN] — upload/replace single sub-destination image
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
//  POST /  [ADMIN]
// =============================================================================
router.post("/", requireAdmin, handleUpload(uploadDestinationAssets), async (req, res, next) => {
  try {
    await ensureDestinationColumns();
    const { name, country, description, about_description } = req.body;

    if (!name || !country) return res.status(400).json({ error: "Name and country are required." });

    const attractions     = safeJSON(req.body.attractions);
    const tips            = safeJSON(req.body.tips);
    const slugBase        = get(req.body.slug) ? slugify(get(req.body.slug)) : slugify(name);
    const slug            = await ensureUniqueSlug(pool, "destinations", slugBase, null);
    const metaTitle       = req.body.meta_title || `${name} Tour Packages`;
    const metaDescription = req.body.meta_description || description || about_description || null;
    const destinationType = req.body.destination_type || "International";
    const heroSlides = buildHeroSlides(req.body, req);
    const primaryHeroImage = heroSlides[0]?.src || firstFileName(req, "hero_image") || firstFileName(req, "image");

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO destinations
         (name, country, description, about_description, best_time, climate, language, currency,
          region_id, image_url, is_popular, attractions, tips, slug, meta_title, meta_description, destination_type,
          seo_keywords, canonical_url, hero_title, hero_eyebrow, hero_headline_price, hero_subtitle,
          hero_trust_lines, hero_slides, hero_image, mobile_hero_image,
          hero_cta_text, hero_cta_link, hero_image_alt, seo_content_enabled, seo_content_title,
          seo_content_body, gallery_enabled, sticky_label, sticky_price, wa_message, starting_price,
          sub_destinations_intro, sub_destinations, travel_categories, guide_sections)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41)
         RETURNING *`,
        [
          name, country, description || null, about_description || null,
          req.body.best_time || null, req.body.climate || null,
          req.body.language || null, req.body.currency || null,
          req.body.region_id || null,
          firstFileName(req, "image"),
          JSON.stringify(attractions), JSON.stringify(tips),
          slug, metaTitle, metaDescription, destinationType,
          req.body.seo_keywords || null,
          req.body.canonical_url || null,
          req.body.hero_title || req.body.hero_headline_main || name,
          req.body.hero_eyebrow || null,
          req.body.hero_headline_price || null,
          req.body.hero_subtitle || description || null,
          JSON.stringify(normalizeJsonArray(req.body.hero_trust_lines)),
          JSON.stringify(heroSlides),
          primaryHeroImage,
          firstFileName(req, "mobile_hero_image"),
          req.body.hero_cta_text || "Get Quote",
          req.body.hero_cta_link || null,
          req.body.hero_image_alt || `${name} tour packages`,
          boolValue(req.body.seo_content_enabled, false),
          req.body.seo_content_title || `About ${name} Tour Packages`,
          req.body.seo_content_body || about_description || null,
          boolValue(req.body.gallery_enabled, false),
          req.body.sticky_label || `${name} from`,
          req.body.sticky_price || null,
          req.body.wa_message || null,
          numericOrNull(req.body.starting_price),
          req.body.sub_destinations_intro || null,
          JSON.stringify(normalizeJsonArray(req.body.sub_destinations)),
          JSON.stringify(normalizeJsonArray(req.body.travel_categories)),
          JSON.stringify(normalizeJsonArray(req.body.guide_sections)),
        ]
      );
      await syncDestinationExtras(client, result.rows[0].id, req.body, req);
      await client.query("COMMIT");
      const extras = await fetchDestinationExtras(result.rows[0].id);
      res.status(201).json({ ...normalizeDestination(result.rows[0]), ...extras });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /  [PUBLIC] — supports ?destinationType=Domestic|International
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    await ensureDestinationColumns();
    const { destinationType } = req.query;

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const values = [];
    let whereClause = "";

    if (destinationType === "Domestic" || destinationType === "International") {
      whereClause = `WHERE d.destination_type = $1`;
      values.push(destinationType);
    }

    const countResult = await pool.query(
      `SELECT COUNT(d.id)::int AS total FROM destinations d ${whereClause}`,
      values
    );
    const total      = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const dataValues = [...values, limit, offset];
    const data = await pool.query(
      `SELECT d.*, r.name AS region_name
       FROM destinations d
       LEFT JOIN regions r ON d.region_id = r.id
       ${whereClause}
       ORDER BY d.id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      dataValues
    );
    res.json({
      data:        data.rows.map(normalizeDestination),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /popular  [PUBLIC] — supports ?destinationType=Domestic|International
//  MUST be before /:identifier
// =============================================================================
router.get("/popular", async (req, res, next) => {
  try {
    await ensureDestinationColumns();
    const { destinationType } = req.query;

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 24));
    const offset = (page - 1) * limit;

    const values = [];
    let whereClause = "WHERE d.is_popular = true";

    if (destinationType === "Domestic" || destinationType === "International") {
      whereClause += ` AND d.destination_type = $1`;
      values.push(destinationType);
    }

    const countResult = await pool.query(
      `SELECT COUNT(d.id)::int AS total FROM destinations d ${whereClause}`,
      values
    );
    const total      = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const dataValues = [...values, limit, offset];
    const data = await pool.query(
      `SELECT d.*, COUNT(p.id)::int AS package_count
       FROM destinations d
       LEFT JOIN packages p ON d.id = p.destination_id
       ${whereClause}
       GROUP BY d.id ORDER BY d.name ASC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      dataValues
    );
    res.json({
      data:        data.rows.map(normalizeDestination),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /:identifier  [PUBLIC]
// =============================================================================
router.get("/:identifier", async (req, res, next) => {
  try {
    await ensureDestinationColumns();
    const { identifier } = req.params;
    const isId = /^\d+$/.test(identifier);
    const data = await pool.query(
      `SELECT * FROM destinations WHERE ${isId ? "id" : "slug"} = $1`,
      [isId ? Number(identifier) : identifier]
    );
    if (data.rows.length === 0) return res.status(404).json({ error: "Destination not found." });
    const destination = normalizeDestination(data.rows[0]);
    const extras = await fetchDestinationExtras(destination.id);
    res.json({ ...destination, ...extras });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  PUT /:id  [ADMIN]
// =============================================================================
router.put("/:id", requireAdmin, handleUpload(uploadDestinationAssets), async (req, res, next) => {
  try {
    await ensureDestinationColumns();
    const { id } = req.params;
    if (!validateId(id, res)) return;

    const { name, country, description, about_description } = req.body;
    if (!name || !country) return res.status(400).json({ error: "Name and country are required." });

    const slugBase        = get(req.body.slug) ? slugify(get(req.body.slug)) : slugify(name);
    const slug            = await ensureUniqueSlug(pool, "destinations", slugBase, Number(id));
    const metaTitle       = req.body.meta_title || `${name} Tour Packages`;
    const metaDescription = req.body.meta_description || description || about_description || null;
    const destinationType = req.body.destination_type || "International";
    const heroSlides = buildHeroSlides(req.body, req);

    const fields = [
      "name=$1","country=$2","description=$3","about_description=$4",
      "best_time=$5","climate=$6","language=$7","currency=$8",
      "region_id=$9","attractions=$10","tips=$11","slug=$12",
      "meta_title=$13","meta_description=$14","destination_type=$15",
      "seo_keywords=$16","canonical_url=$17","hero_title=$18","hero_eyebrow=$19",
      "hero_headline_price=$20","hero_subtitle=$21","hero_trust_lines=$22","hero_slides=$23",
      "hero_cta_text=$24","hero_cta_link=$25","hero_image_alt=$26",
      "seo_content_enabled=$27","seo_content_title=$28","seo_content_body=$29",
      "gallery_enabled=$30","sticky_label=$31","sticky_price=$32","wa_message=$33",
      "starting_price=$34",
    ];
    const values = [
      name, country, description || null, about_description || null,
      req.body.best_time || null, req.body.climate || null,
      req.body.language || null, req.body.currency || null,
      req.body.region_id || null,
      JSON.stringify(safeJSON(req.body.attractions)),
      JSON.stringify(safeJSON(req.body.tips)),
      slug, metaTitle, metaDescription, destinationType,
      req.body.seo_keywords || null,
      req.body.canonical_url || null,
      req.body.hero_title || req.body.hero_headline_main || name,
      req.body.hero_eyebrow || null,
      req.body.hero_headline_price || null,
      req.body.hero_subtitle || description || null,
      JSON.stringify(normalizeJsonArray(req.body.hero_trust_lines)),
      JSON.stringify(heroSlides),
      req.body.hero_cta_text || "Get Quote",
      req.body.hero_cta_link || null,
      req.body.hero_image_alt || `${name} tour packages`,
      boolValue(req.body.seo_content_enabled, false),
      req.body.seo_content_title || `About ${name} Tour Packages`,
      req.body.seo_content_body || about_description || null,
      boolValue(req.body.gallery_enabled, false),
      req.body.sticky_label || `${name} from`,
      req.body.sticky_price || null,
      req.body.wa_message || null,
      numericOrNull(req.body.starting_price),
    ];

    const coverImage = firstFileName(req, "image");
    const heroImage = firstFileName(req, "hero_image");
    const mobileHeroImage = firstFileName(req, "mobile_hero_image");
    if (coverImage) { fields.push(`image_url=$${values.length + 1}`); values.push(coverImage); }
    if (heroImage || heroSlides[0]?.src) { fields.push(`hero_image=$${values.length + 1}`); values.push(heroImage || heroSlides[0].src); }
    if (mobileHeroImage) { fields.push(`mobile_hero_image=$${values.length + 1}`); values.push(mobileHeroImage); }
    if (req.body.sub_destinations_intro !== undefined) {
      fields.push(`sub_destinations_intro=$${values.length + 1}`);
      values.push(req.body.sub_destinations_intro || null);
    }
    if (req.body.sub_destinations !== undefined) {
      fields.push(`sub_destinations=$${values.length + 1}`);
      values.push(JSON.stringify(normalizeJsonArray(req.body.sub_destinations)));
    }
    if (req.body.travel_categories !== undefined) {
      fields.push(`travel_categories=$${values.length + 1}`);
      values.push(JSON.stringify(normalizeJsonArray(req.body.travel_categories)));
    }
    if (req.body.guide_sections !== undefined) {
      fields.push(`guide_sections=$${values.length + 1}`);
      values.push(JSON.stringify(normalizeJsonArray(req.body.guide_sections)));
    }
    values.push(id);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `UPDATE destinations SET ${fields.join(", ")} WHERE id=$${values.length} RETURNING *`,
        values
      );
      if (result.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Destination not found." });
      }
      await syncDestinationExtras(client, Number(id), req.body, req);
      await client.query("COMMIT");
      const extras = await fetchDestinationExtras(Number(id));
      res.json({ ...normalizeDestination(result.rows[0]), ...extras });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateId(id, res)) return;

    const data = await pool.query("DELETE FROM destinations WHERE id=$1 RETURNING image_url", [id]);
    if (data.rows.length === 0) return res.status(404).json({ error: "Destination not found." });

    const image = data.rows[0].image_url;
    if (image) fs.unlink(`uploads/${image}`, (err) => { if (err) logger.warn(`Failed to delete image: ${image}`); });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
