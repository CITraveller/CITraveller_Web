import express from "express";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadPromoHeroSlides, handleUpload } from "../utils/upload.js";
import { slugify } from "../utils/slug.js";
import { ensureUniqueSlug } from "../utils/uniqueSlug.js";
import logger from "../utils/logger.js";

const router = express.Router();

const get = (val) => (Array.isArray(val) ? val[0] : val);

function safeJson(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : fallback;
      if (fallback && typeof fallback === "object") {
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback;
      }
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }
  if (value && typeof value === "object") return value;
  return fallback;
}

function normalizePromo(row) {
  if (!row) return row;
  return {
    ...row,
    hero_trust_lines: safeJson(row.hero_trust_lines),
    hero_slides: safeJson(row.hero_slides),
    related_destinations: safeJson(row.related_destinations),
    deal_section:
      row.deal_section && typeof row.deal_section === "object"
        ? row.deal_section
        : safeJson(row.deal_section, {}),
    experiences: safeJson(row.experiences),
    why_items: safeJson(row.why_items),
    faqs: safeJson(row.faqs),
    testimonials: safeJson(row.testimonials),
    package_filters:
      row.package_filters && typeof row.package_filters === "object"
        ? row.package_filters
        : safeJson(row.package_filters, {}),
  };
}

async function ensurePromoTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS promo_pages (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'draft',
      destination_filter VARCHAR(255),
      hero_eyebrow TEXT,
      hero_headline_main VARCHAR(255),
      hero_headline_price VARCHAR(255),
      hero_subcopy TEXT,
      hero_trust_lines JSONB NOT NULL DEFAULT '[]'::jsonb,
      hero_slides JSONB NOT NULL DEFAULT '[]'::jsonb,
      sticky_label VARCHAR(120),
      sticky_price VARCHAR(120),
      wa_message TEXT,
      seo_title VARCHAR(255),
      seo_description TEXT,
      seo_image TEXT,
      experiences JSONB NOT NULL DEFAULT '[]'::jsonb,
      why_items JSONB NOT NULL DEFAULT '[]'::jsonb,
      faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
      testimonials JSONB NOT NULL DEFAULT '[]'::jsonb,
      package_filters JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
    )
  `);
  await pool.query(
    `CREATE UNIQUE INDEX IF NOT EXISTS promo_pages_slug_unique ON promo_pages (slug)`
  );
  await pool.query(`ALTER TABLE promo_pages ADD COLUMN IF NOT EXISTS related_destinations JSONB NOT NULL DEFAULT '[]'::jsonb`);
  await pool.query(`ALTER TABLE promo_pages ADD COLUMN IF NOT EXISTS deal_section JSONB NOT NULL DEFAULT '{}'::jsonb`);
}

async function seedDefaultBaliPromo() {
  const existing = await pool.query(
    `SELECT id FROM promo_pages WHERE slug = $1 LIMIT 1`,
    ["bali-tour-packages"]
  );
  if (existing.rows.length > 0) return;

  await pool.query(
    `INSERT INTO promo_pages (
      slug, title, status, destination_filter,
      hero_eyebrow, hero_headline_main, hero_headline_price, hero_subcopy,
      hero_trust_lines, sticky_label, sticky_price, wa_message,
      seo_title, seo_description,
      experiences, why_items, faqs, testimonials, package_filters
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19
    )`,
    [
      "bali-tour-packages",
      "Bali Tour Packages",
      "published",
      "Bali",
      "Limited-Time Offer · Up to 35% Off",
      "Bali Tour Packages",
      "Starting @ ₹29,999*",
      "Luxury villas, pristine beaches, island tours & romantic getaways.",
      JSON.stringify(["✓ 24×7 Support", "✓ Customized Trips", "✓ Best Price Deals", "✓ Trusted Experts"]),
      "Bali from",
      "₹29,999",
      "Hi CITraveller! I'm interested in a Bali tour package. Can you share details?",
      "Best Bali Tour Packages from India | CITraveller",
      "Explore Bali with CITraveller! Bali tour packages starting at ₹29,999 — custom holidays covering Ubud, Seminyak, Nusa Penida, Uluwatu & more.",
      JSON.stringify([
        { icon: "🏖️", title: "Seminyak Beaches", desc: "Sunset cocktails, boutique resorts, and the finest beach clubs in Bali." },
        { icon: "🌾", title: "Ubud Rice Terraces", desc: "Tegallalang's iconic stepped paddy fields at golden hour — pure magic." },
        { icon: "🏝️", title: "Nusa Penida Island", desc: "Kelingking cliff, Angel's Billabong, and the clearest blue waters." },
      ]),
      JSON.stringify([
        { icon: "✦", title: "100% Customized", desc: "Every Bali trip built around your pace, interests, and budget." },
        { icon: "💰", title: "Transparent Pricing", desc: "Clear cost breakdown before you confirm." },
      ]),
      JSON.stringify([
        {
          q: "How much does a 6-night Bali trip from India cost?",
          a: "A 6-night mid-range Bali trip from India starts at ₹35,000–₹55,000 per person.",
        },
      ]),
      JSON.stringify([
        {
          name: "Priya & Rahul S.",
          city: "Pune",
          trip: "6N Bali Romantic Escape",
          rating: 5,
          text: "The Ubud villa was stunning and transfers were seamless.",
        },
      ]),
      JSON.stringify({ destination: "Bali", featured: "true" }),
    ]
  );
  logger.info("Seeded default Bali promo page.");
}

const HERO_SLIDE_COUNT = 3;
const DEFAULT_SLIDE_POSITIONS = ["50% 40%", "50% 35%", "50% 30%"];

function stripUploadPath(src) {
  if (!src || typeof src !== "string") return "";
  const trimmed = src.trim();
  const fromUrl = trimmed.match(/\/uploads\/([^/?#]+)$/i);
  if (fromUrl) return fromUrl[1];
  return trimmed.replace(/^\/uploads\//, "").trim();
}

function buildHeroSlides(req) {
  const meta = safeJson(req.body.hero_slides, []);
  const slides = [];

  for (let i = 0; i < HERO_SLIDE_COUNT; i++) {
    const uploaded = req.files?.[`hero_slide_${i}`]?.[0];
    const m = meta[i] && typeof meta[i] === "object" ? meta[i] : {};
    const pos = m.pos || DEFAULT_SLIDE_POSITIONS[i] || "50% 40%";
    const label = m.label || `Slide ${i + 1}`;

    if (uploaded?.filename) {
      slides.push({ src: uploaded.filename, pos, label });
    } else {
      const src = stripUploadPath(m.src);
      if (src) slides.push({ src, pos, label });
    }
  }

  return slides;
}

function buildPromoFields(body, req = null) {
  const heroSlidesJson = req
    ? JSON.stringify(buildHeroSlides(req))
    : JSON.stringify(safeJson(body.hero_slides));

  return {
    title: get(body.title),
    status: get(body.status) || "draft",
    destination_filter: get(body.destination_filter) || null,
    hero_eyebrow: get(body.hero_eyebrow) || null,
    hero_headline_main: get(body.hero_headline_main) || null,
    hero_headline_price: get(body.hero_headline_price) || null,
    hero_subcopy: get(body.hero_subcopy) || null,
    hero_trust_lines: JSON.stringify(safeJson(body.hero_trust_lines)),
    hero_slides: heroSlidesJson,
    sticky_label: get(body.sticky_label) || null,
    sticky_price: get(body.sticky_price) || null,
    wa_message: get(body.wa_message) || null,
    seo_title: get(body.seo_title) || null,
    seo_description: get(body.seo_description) || null,
    seo_image: get(body.seo_image) || null,
    experiences: JSON.stringify(safeJson(body.experiences)),
    why_items: JSON.stringify(safeJson(body.why_items)),
    faqs: JSON.stringify(safeJson(body.faqs)),
    related_destinations: JSON.stringify(safeJson(body.related_destinations)),
    related_enabled: get(body.related_enabled) !== 'false',
    deal_section: JSON.stringify(
      body.deal_section && typeof body.deal_section === "object"
        ? body.deal_section
        : safeJson(body.deal_section, {})
    ),
    testimonials: JSON.stringify(safeJson(body.testimonials)),
    package_filters: JSON.stringify(
      body.package_filters && typeof body.package_filters === "object"
        ? body.package_filters
        : safeJson(body.package_filters, {})
    ),
  };
}

// =============================================================================
// GET /  [PUBLIC — published only unless admin query]
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    await ensurePromoTable();
    const adminView = req.query.admin === "true" && req.headers.authorization;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || "").trim().toLowerCase();

    const values = [];
    const where = [];
    let idx = 1;

    if (!adminView) {
      where.push(`status = 'published'`);
    }
    if (search) {
      where.push(`(LOWER(title) LIKE $${idx} OR LOWER(slug) LIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }

    const whereStr = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM promo_pages ${whereStr}`,
      values
    );
    const total = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const dataResult = await pool.query(
      `SELECT id, slug, title, status, destination_filter, seo_title, updated_at, created_at
       FROM promo_pages ${whereStr}
       ORDER BY updated_at DESC, id DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, limit, offset]
    );

    res.json({
      data: dataResult.rows,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
// GET /admin/all  [ADMIN]
// =============================================================================
router.get("/admin/all", requireAdmin, async (req, res, next) => {
  try {
    await ensurePromoTable();
    req.query.admin = "true";
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim();

    const values = [];
    const where = ["1=1"];
    let idx = 1;

    if (search) {
      where.push(`(LOWER(title) LIKE $${idx} OR LOWER(slug) LIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (status === "draft" || status === "published") {
      where.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }

    const whereStr = where.join(" AND ");
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM promo_pages WHERE ${whereStr}`,
      values
    );
    const total = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const dataResult = await pool.query(
      `SELECT * FROM promo_pages WHERE ${whereStr}
       ORDER BY updated_at DESC, id DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, limit, offset]
    );

    res.json({
      data: dataResult.rows.map(normalizePromo),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
// GET /admin/:id  [ADMIN — any status]
// =============================================================================
router.get("/admin/:id", requireAdmin, async (req, res, next) => {
  try {
    await ensurePromoTable();
    const id = parseInt(req.params.id, 10);
    const result = await pool.query(`SELECT * FROM promo_pages WHERE id = $1 LIMIT 1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Promo page not found." });
    }
    res.json(normalizePromo(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
// GET /:slug  [PUBLIC — published only]
// =============================================================================
router.get("/:slug", async (req, res, next) => {
  try {
    await ensurePromoTable();
    await seedDefaultBaliPromo();

    const param = req.params.slug;
    if (param === "admin") return res.status(404).json({ error: "Promo page not found." });

    const result = await pool.query(
      `SELECT * FROM promo_pages WHERE slug = $1 AND status = 'published' LIMIT 1`,
      [param]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Promo page not found." });
    }

    res.json(normalizePromo(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
// POST /  [ADMIN]
// =============================================================================
router.post("/", requireAdmin, handleUpload(uploadPromoHeroSlides), async (req, res, next) => {
  try {
    await ensurePromoTable();

    const title = get(req.body.title);
    if (!title) return res.status(400).json({ error: "Title is required." });

    const slugInput = get(req.body.slug) || slugify(title);
    const slug = await ensureUniqueSlug(pool, "promo_pages", slugInput, null);
    const built = buildPromoFields(req.body, req);

    const result = await pool.query(
      `INSERT INTO promo_pages (
        slug, title, status, destination_filter,
        hero_eyebrow, hero_headline_main, hero_headline_price, hero_subcopy,
        hero_trust_lines, hero_slides, sticky_label, sticky_price, wa_message,
        seo_title, seo_description, seo_image,
        experiences, why_items, faqs, related_destinations, related_enabled, deal_section, testimonials, package_filters
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24
      ) RETURNING *`,
      [
        slug,
        title,
        built.status,
        built.destination_filter,
        built.hero_eyebrow,
        built.hero_headline_main,
        built.hero_headline_price,
        built.hero_subcopy,
        built.hero_trust_lines,
        built.hero_slides,
        built.sticky_label,
        built.sticky_price,
        built.wa_message,
        built.seo_title,
        built.seo_description,
        built.seo_image,
        built.experiences,
        built.why_items,
        built.faqs,
        built.related_destinations,
        built.related_enabled,
        built.deal_section,
        built.testimonials,
        built.package_filters,
      ]
    );

    res.status(201).json(normalizePromo(result.rows[0]));
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This URL slug is already in use. Choose another slug." });
    }
    next(err);
  }
});

// =============================================================================
// PUT /:id  [ADMIN]
// =============================================================================
router.put("/:id", requireAdmin, handleUpload(uploadPromoHeroSlides), async (req, res, next) => {
  try {
    await ensurePromoTable();
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "Valid promo id is required." });
    }

    const title = get(req.body.title);
    if (!title) return res.status(400).json({ error: "Title is required." });

    const slugInput = get(req.body.slug) || slugify(title);
    const slug = await ensureUniqueSlug(pool, "promo_pages", slugInput, id);

    const built = buildPromoFields(req.body, req);

    const result = await pool.query(
      `UPDATE promo_pages SET
        slug=$1, title=$2, status=$3, destination_filter=$4,
        hero_eyebrow=$5, hero_headline_main=$6, hero_headline_price=$7, hero_subcopy=$8,
        hero_trust_lines=$9, hero_slides=$10, sticky_label=$11, sticky_price=$12, wa_message=$13,
        seo_title=$14, seo_description=$15, seo_image=$16,
        experiences=$17, why_items=$18, faqs=$19, related_destinations=$20, related_enabled=$21, deal_section=$22, testimonials=$23, package_filters=$24,
        updated_at=NOW()
      WHERE id=$25 RETURNING *`,
      [
        slug,
        title,
        built.status,
        built.destination_filter,
        built.hero_eyebrow,
        built.hero_headline_main,
        built.hero_headline_price,
        built.hero_subcopy,
        built.hero_trust_lines,
        built.hero_slides,
        built.sticky_label,
        built.sticky_price,
        built.wa_message,
        built.seo_title,
        built.seo_description,
        built.seo_image,
        built.experiences,
        built.why_items,
        built.faqs,
        built.related_destinations,
        built.related_enabled,
        built.deal_section,
        built.testimonials,
        built.package_filters,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Promo page not found." });
    }

    res.json(normalizePromo(result.rows[0]));
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This URL slug is already in use. Choose another slug." });
    }
    next(err);
  }
});

// =============================================================================
// DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await ensurePromoTable();
    const id = parseInt(req.params.id, 10);
    const result = await pool.query(`DELETE FROM promo_pages WHERE id=$1 RETURNING id`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Promo page not found." });
    }
    res.json({ message: "Promo page deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
