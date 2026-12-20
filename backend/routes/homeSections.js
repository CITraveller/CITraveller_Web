import express from "express";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadHomeSectionAssets, handleUpload } from "../utils/upload.js";

const router = express.Router();

const DEFAULT_SECTIONS = {
  domestic: {
    section_key: "domestic",
    enabled: true,
    title: "India Trips",
    subtitle: "A Journey Through Time, Colour And Culture",
    button_text: "Explore",
    button_url: "/domestic-destinations",
    background_image: "",
  },
  banner_carousel: {
    section_key: "banner_carousel",
    enabled: true,
    title: "Home Banner Carousel",
    subtitle: "",
    button_text: "",
    button_url: "",
    background_image: "",
    carousel_slides: [],
  },
  international: {
    section_key: "international",
    enabled: true,
    title: "International Trips",
    subtitle: "Explore The World Beyond Borders",
    button_text: "Explore",
    button_url: "/international-destinations",
    background_image: "",
  },
};

async function ensureHomeSections() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS home_sections (
      section_key VARCHAR(40) PRIMARY KEY,
      enabled BOOLEAN NOT NULL DEFAULT true,
      title VARCHAR(160) NOT NULL,
      subtitle TEXT,
      button_text VARCHAR(80),
      button_url TEXT,
      background_image TEXT,
      carousel_slides JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`ALTER TABLE home_sections ADD COLUMN IF NOT EXISTS carousel_slides JSONB NOT NULL DEFAULT '[]'::jsonb`);

  for (const section of Object.values(DEFAULT_SECTIONS)) {
    await pool.query(
      `INSERT INTO home_sections
       (section_key, enabled, title, subtitle, button_text, button_url, background_image, carousel_slides)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (section_key) DO NOTHING`,
      [
        section.section_key,
        section.enabled,
        section.title,
        section.subtitle,
        section.button_text,
        section.button_url,
        section.background_image,
        JSON.stringify(section.carousel_slides || []),
      ]
    );
  }
}

function safeJsonArray(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalize(row) {
  const fallback = DEFAULT_SECTIONS[row?.section_key] || {};
  return {
    ...fallback,
    ...row,
    enabled: row?.enabled !== false,
    carousel_slides: safeJsonArray(row?.carousel_slides || fallback.carousel_slides),
  };
}

function firstFileName(req, field) {
  const files = req.files?.[field];
  return Array.isArray(files) && files[0] ? files[0].filename : null;
}

router.get("/", async (_req, res, next) => {
  try {
    await ensureHomeSections();
    const result = await pool.query(`SELECT * FROM home_sections ORDER BY section_key ASC`);
    const sections = { ...DEFAULT_SECTIONS };
    result.rows.forEach((row) => {
      sections[row.section_key] = normalize(row);
    });
    res.json(sections);
  } catch (err) {
    next(err);
  }
});

router.put("/:sectionKey", requireAdmin, handleUpload(uploadHomeSectionAssets), async (req, res, next) => {
  try {
    await ensureHomeSections();
    const sectionKey = String(req.params.sectionKey || "").toLowerCase();
    if (!DEFAULT_SECTIONS[sectionKey]) {
      return res.status(400).json({ error: "Invalid home section key." });
    }

    const existing = await pool.query(`SELECT * FROM home_sections WHERE section_key = $1`, [sectionKey]);
    const current = normalize(existing.rows[0] || DEFAULT_SECTIONS[sectionKey]);
    const image = firstFileName(req, "image") || current.background_image || "";
    const incomingSlides = safeJsonArray(req.body.carousel_slides);
    const currentSlides = safeJsonArray(current.carousel_slides);
    const slides = incomingSlides.map((slide, index) => ({
      image: firstFileName(req, `banner_slide_${index}`) || slide.image || currentSlides[index]?.image || "",
      url: slide.url || "",
      alt: slide.alt || "",
    })).filter((slide) => slide.image);

    const result = await pool.query(
      `INSERT INTO home_sections
       (section_key, enabled, title, subtitle, button_text, button_url, background_image, carousel_slides, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (section_key)
       DO UPDATE SET
         enabled = EXCLUDED.enabled,
         title = EXCLUDED.title,
         subtitle = EXCLUDED.subtitle,
         button_text = EXCLUDED.button_text,
         button_url = EXCLUDED.button_url,
         background_image = EXCLUDED.background_image,
         carousel_slides = EXCLUDED.carousel_slides,
         updated_at = NOW()
       RETURNING *`,
      [
        sectionKey,
        req.body.enabled !== "false" && req.body.enabled !== false,
        req.body.title || DEFAULT_SECTIONS[sectionKey].title,
        req.body.subtitle || "",
        req.body.button_text || "Explore",
        req.body.button_url || DEFAULT_SECTIONS[sectionKey].button_url,
        image,
        JSON.stringify(slides),
      ]
    );

    res.json(normalize(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

export default router;
