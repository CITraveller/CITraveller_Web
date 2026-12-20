import express from "express";
import pool from "../config/db.js";
import fs from "fs";
import { requireAdmin } from "../middleware/auth.js";
import { uploadPackageImages, handleUpload } from "../utils/upload.js";
import logger from "../utils/logger.js";
import { slugify } from "../utils/slug.js";
import { ensureUniqueSlug } from "../utils/uniqueSlug.js";

const router = express.Router();

// ── Helpers ───────────────────────────────────────────────────────────────────
const get         = (val)   => (Array.isArray(val) ? val[0] : val);
const hasBodyKey  = (b, k)  => Object.prototype.hasOwnProperty.call(b, k);
const toArray     = (v)     => (Array.isArray(v) ? v : v ? [v] : []);
const uniqueImages = (imgs) => [...new Set(imgs.filter(Boolean))].slice(0, 4);
const packageDestinationIdsSql =
  "CASE WHEN COALESCE(array_length(p.destination_ids, 1), 0) > 0 THEN p.destination_ids ELSE ARRAY[p.destination_id] END";

const getImageFiles  = (req) =>
  [...toArray(req.files?.image), ...toArray(req.files?.images)].slice(0, 4);
const getExistingImages = (req) =>
  toArray(req.body.existing_images).filter(Boolean).slice(0, 4);

const parseStoredImages = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {}
    if (value.startsWith("{") && value.endsWith("}")) {
      return value.slice(1, -1).split(",").map((i) => i.trim().replace(/^"|"$/g, "")).filter(Boolean);
    }
    return [value];
  }
  return [];
};

const normalizePackageImages = (row) => {
  if (!row) return row;
  return { ...row, images: uniqueImages([...parseStoredImages(row.images), row.image]) };
};

const normalizeDestinationIds = (raw) => {
  const values = (() => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return raw.split(",");
    }
    return [];
  })();

  return [...new Set(
    values
      .map((id) => parseInt(id, 10))
      .filter((id) => Number.isInteger(id) && id > 0)
  )];
};

function parseJsonArrayField(raw, fieldName) {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) throw new Error(`${fieldName} must be a JSON array`);
    return parsed;
  } catch (err) {
    const error = new Error(`Invalid ${fieldName} payload: ${err.message}`);
    error.statusCode = 400;
    throw error;
  }
}

// ── Column cache (unchanged logic) ───────────────────────────────────────────
let _cachedCols = null;
async function getPackageColumns() {
  if (_cachedCols) return _cachedCols;
  await pool.query(`ALTER TABLE packages ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}'`);
  await pool.query(`ALTER TABLE packages ADD COLUMN IF NOT EXISTS destination_ids INTEGER[] DEFAULT '{}'`);
  await pool.query(
    `UPDATE packages SET images = ARRAY[image]
     WHERE image IS NOT NULL AND COALESCE(array_length(images, 1), 0) = 0`
  );
  await pool.query(
    `UPDATE packages SET destination_ids = ARRAY[destination_id]
     WHERE destination_id IS NOT NULL AND COALESCE(array_length(destination_ids, 1), 0) = 0`
  );
  const result = await pool.query(
    `SELECT column_name FROM information_schema.columns WHERE table_name = 'packages'`
  );
  _cachedCols = result.rows.map((r) => r.column_name);
  logger.debug(`packages columns: ${_cachedCols.join(", ")}`);
  return _cachedCols;
}

// ── Validate integer param helper ─────────────────────────────────────────────
function requireIntId(id) {
  if (!id || Number.isNaN(Number(id)) || !Number.isInteger(Number(id)) || Number(id) < 1) {
    const err = new Error("Valid package id is required.");
    err.statusCode = 400;
    throw err;
  }
}

// =============================================================================
//  POST /  — Create package  [ADMIN]
// =============================================================================
router.post("/", requireAdmin, handleUpload(uploadPackageImages), async (req, res, next) => {
  try {
    const cols = await getPackageColumns();

    const title          = get(req.body.title);
    const destination_id = get(req.body.destination_id);
    const destinationIds = normalizeDestinationIds(get(req.body.destination_ids));
    if (destination_id && destinationIds.length === 0) destinationIds.push(parseInt(destination_id, 10));
    const days           = get(req.body.days);
    const nights         = get(req.body.nights);
    const price          = get(req.body.price);
    const max_travelers  = get(req.body.max_travelers);
    const hotel_rating   = get(req.body.hotel_rating);
    const description    = get(req.body.description);
    const discount       = get(req.body.discount);
    const featured       = get(req.body.featured);
    const homepageSectionsRaw = get(req.body.homepage_sections);
    const homepageSections = (() => {
      try { return homepageSectionsRaw ? JSON.parse(homepageSectionsRaw) : []; }
      catch { return []; }
    })();
    const package_type   = get(req.body.package_type);
    const inclusions_raw = get(req.body.inclusions);
    const exclusions_raw = get(req.body.exclusions);
    const itinerary_raw  = get(req.body.itinerary);

    if (!title)          return res.status(400).json({ error: "Title is required." });
    if (destinationIds.length === 0) return res.status(400).json({ error: "Destination is required." });
    if (!price)          return res.status(400).json({ error: "Price is required." });

    const parsedInclusions = parseJsonArrayField(inclusions_raw, "inclusions");
    const parsedExclusions = parseJsonArrayField(exclusions_raw, "exclusions");
    const parsedItinerary  = parseJsonArrayField(itinerary_raw,  "itinerary");

    const cleanInclusions = parsedInclusions.filter((i) => typeof i === "string" && i.trim());
    const cleanExclusions = parsedExclusions.filter((i) => typeof i === "string" && i.trim());

    const imageNames = uniqueImages(getImageFiles(req).map((f) => f.filename));
    const image = imageNames[0] || null;

    const slugInput = get(req.body.slug) || title;
    const slug = await ensureUniqueSlug(pool, "packages", slugInput, null);

    const fields = [
      "title", "destination_id", "days", "nights", "price",
      "max_travelers", "hotel_rating", "description", "discount",
      "featured", "homepage_sections", "package_type", "inclusions", "exclusions", "itinerary", "image", "slug",
    ];
    const values = [
      title,
      destinationIds[0],
      days            ? parseInt(days)             : null,
      nights          ? parseInt(nights)           : null,
      price           ? parseInt(price)            : null,
      max_travelers   ? parseInt(max_travelers)    : null,
      hotel_rating    ? parseFloat(hotel_rating)   : null,
      description     || null,
      discount        ? parseInt(discount)         : 0,
      featured === "true" || featured === true,
      homepageSections,
      package_type    || null,
      cleanInclusions,
      cleanExclusions,
      JSON.stringify(parsedItinerary),
      image,
      slug,
    ];

    if (cols.includes("destination_ids")) { fields.push("destination_ids"); values.push(destinationIds); }
    if (cols.includes("images")) { fields.push("images"); values.push(imageNames); }

    const optional = {
      total_seats: get(req.body.total_seats) ? parseInt(get(req.body.total_seats)) : null,
      start_date:  get(req.body.start_date)  || null,
      end_date:    get(req.body.end_date)    || null,
    };

    if (cols.includes("start_date") && cols.includes("end_date")) {
      const sd = optional.start_date, ed = optional.end_date;
      if (sd && ed && new Date(ed) < new Date(sd)) {
        return res.status(400).json({ error: "End date must be after start date." });
      }
    }

    for (const [col, val] of Object.entries(optional)) {
      if (cols.includes(col)) { fields.push(col); values.push(val); }
    }

    const placeholders = fields.map((_, i) => `$${i + 1}`).join(", ");
    const result = await pool.query(
      `INSERT INTO packages (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    res.status(201).json(normalizePackageImages(result.rows[0]));
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This URL slug is already in use. Edit the slug and try again." });
    }
    next(err);
  }
});

// =============================================================================
//  GET /  — All packages  [PUBLIC]
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    await getPackageColumns();
    const { search, query, destination, destinationId, category, packageType, style, minPrice, maxPrice, duration, featured, destinationType } = req.query;

    // ── Pagination ────────────────────────────────────────────────────────────
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 12));
    const offset = (page - 1) * limit;

    const searchTerm      = String(search || query || "").trim().toLowerCase();
    const destinationTerm = String(destination || "").trim().toLowerCase();
    const categoryTerm    = String(category || packageType || "").trim().toLowerCase();
    const styleTerm       = String(style || "").trim().toLowerCase();
    const min = minPrice === undefined || minPrice === "" ? NaN : Number(minPrice);
    const max = maxPrice === undefined || maxPrice === "" ? NaN : Number(maxPrice);

    const values = [];
    const where  = ["1=1"];
    let idx = 1;

    if (searchTerm) {
      where.push(
        `(LOWER(p.title) LIKE $${idx} OR LOWER(COALESCE(d.name,'')) LIKE $${idx}
          OR EXISTS (SELECT 1 FROM destinations sd WHERE sd.id = ANY(${packageDestinationIdsSql}) AND LOWER(sd.name) LIKE $${idx})
          OR LOWER(COALESCE(p.package_type,'')) LIKE $${idx} OR LOWER(COALESCE(p.description,'')) LIKE $${idx})`
      );
      values.push(`%${searchTerm}%`); idx++;
    }
    if (destinationTerm) {
      where.push(
        `(LOWER(COALESCE(d.name,'')) LIKE $${idx}
          OR EXISTS (SELECT 1 FROM destinations sd WHERE sd.id = ANY(${packageDestinationIdsSql}) AND LOWER(sd.name) LIKE $${idx})
          OR LOWER(COALESCE(p.package_type,'')) LIKE $${idx})`
      );
      values.push(`%${destinationTerm}%`); idx++;
    }
    const destId = parseInt(destinationId, 10);
    if (!Number.isNaN(destId) && destId > 0) {
      where.push(`(p.destination_id = $${idx} OR $${idx} = ANY(p.destination_ids))`);
      values.push(destId);
      idx++;
    }
    if (categoryTerm) {
      where.push(`LOWER(COALESCE(p.package_type,'')) LIKE $${idx}`);
      values.push(`%${categoryTerm}%`); idx++;
    }
    if (styleTerm) {
      where.push(`LOWER(COALESCE(p.package_type,'')) LIKE $${idx}`);
      values.push(`%${styleTerm}%`); idx++;
    }
    if (!Number.isNaN(min)) { where.push(`p.price >= $${idx}`); values.push(min); idx++; }
    if (!Number.isNaN(max)) { where.push(`p.price <= $${idx}`); values.push(max); idx++; }

    if      (duration === "1-7")  where.push("p.days BETWEEN 1 AND 7");
    else if (duration === "8-14") where.push("p.days BETWEEN 8 AND 14");
    else if (duration === "15+")  where.push("p.days >= 15");

    if (featured === "true") where.push("p.featured = true");

    if (destinationType === "Domestic") {
      where.push(`EXISTS (SELECT 1 FROM destinations td WHERE td.id = ANY(${packageDestinationIdsSql}) AND LOWER(COALESCE(td.country,'')) = 'india')`);
    } else if (destinationType === "International") {
      where.push(`EXISTS (SELECT 1 FROM destinations td WHERE td.id = ANY(${packageDestinationIdsSql}) AND LOWER(COALESCE(td.country,'')) != 'india' AND COALESCE(td.country,'') != '')`);
    }

    // Homepage section filter
    const homepageSection = String(req.query.homepageSection || "").trim().toLowerCase();
    if (homepageSection) {
      where.push(`$${idx} = ANY(p.homepage_sections)`);
      values.push(homepageSection);
      idx++;
    }

    const whereStr = where.join(" AND ");

    // Count query for pagination metadata
    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT p.id)::int AS total
       FROM packages p
       LEFT JOIN destinations d ON p.destination_id = d.id
       WHERE ${whereStr}`,
      values
    );
    const total      = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const dataValues = [...values, limit, offset];
    const result = await pool.query(
      `SELECT p.*,
              COALESCE(
                (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
                 FROM destinations dd
                 WHERE dd.id = ANY(${packageDestinationIdsSql})),
                d.name
              ) AS destination,
              COALESCE(AVG(r.rating), 0) AS calculated_rating,
              COUNT(r.id) AS review_count
       FROM packages p
       LEFT JOIN destinations d ON p.destination_id = d.id
       LEFT JOIN reviews r      ON p.id = r.package_id
       WHERE ${whereStr}
       GROUP BY p.id, d.name
       ORDER BY p.id DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      dataValues
    );

    res.json({
      data:        result.rows.map(normalizePackageImages),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /search  [PUBLIC]
// =============================================================================
router.get("/search", async (req, res, next) => {
  try {
    await getPackageColumns();
    const { query, groupSize } = req.query;
    const values = [];
    let idx = 1;
    let sql = `
      SELECT p.*,
             COALESCE(
               (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
                FROM destinations dd
                WHERE dd.id = ANY(${packageDestinationIdsSql})),
               d.name
             ) AS destination,
             COALESCE(AVG(r.rating), 0) AS calculated_rating,
             COUNT(r.id) AS review_count
      FROM packages p
      LEFT JOIN destinations d ON p.destination_id = d.id
      LEFT JOIN reviews r      ON p.id = r.package_id
      WHERE 1=1
    `;
    if (query) {
      sql += ` AND (
        LOWER(d.name) LIKE $${idx}
        OR EXISTS (SELECT 1 FROM destinations sd WHERE sd.id = ANY(${packageDestinationIdsSql}) AND LOWER(sd.name) LIKE $${idx})
        OR LOWER(p.title) LIKE $${idx}
      )`;
      values.push(`%${String(query).toLowerCase()}%`); idx++;
    }
    if (groupSize && !Number.isNaN(Number(groupSize))) {
      sql += ` AND max_travelers >= $${idx}`;
      values.push(Number(groupSize));
    }
    sql += " GROUP BY p.id, d.name ORDER BY p.id DESC";
    const result = await pool.query(sql, values);
    res.json({ success: true, data: result.rows.map(normalizePackageImages) });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  POST /save  [PUBLIC — user bookmarks]
// =============================================================================
router.post("/save", async (req, res, next) => {
  try {
    const { user_id, package_id } = req.body;
    if (!user_id || !package_id) {
      return res.status(400).json({ message: "Missing user_id or package_id." });
    }
    const uid = parseInt(user_id);
    const pid = parseInt(package_id);
    if (Number.isNaN(uid) || Number.isNaN(pid)) {
      return res.status(400).json({ message: "user_id and package_id must be integers." });
    }

    const existing = await pool.query(
      "SELECT 1 FROM saved_packages WHERE user_id=$1 AND package_id=$2",
      [uid, pid]
    );
    if (existing.rows.length > 0) {
      await pool.query("DELETE FROM saved_packages WHERE user_id=$1 AND package_id=$2", [uid, pid]);
      return res.json({ message: "Removed from saved.", action: "unsaved" });
    }
    const result = await pool.query(
      "INSERT INTO saved_packages (user_id, package_id) VALUES ($1,$2) RETURNING *",
      [uid, pid]
    );
    res.json({ message: "Saved successfully.", data: result.rows[0], action: "saved" });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /saved/:userId  [PUBLIC]
// =============================================================================
router.get("/saved/:userId", async (req, res, next) => {
  try {
    await getPackageColumns();
    const userId = parseInt(req.params.userId);
    if (Number.isNaN(userId)) return res.status(400).json({ error: "Invalid userId." });

    const result = await pool.query(
      `SELECT p.* FROM saved_packages sp
       JOIN packages p ON sp.package_id = p.id
       WHERE sp.user_id = $1`,
      [userId]
    );
    res.json(result.rows.map(normalizePackageImages));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /destination/:id  [PUBLIC]
// =============================================================================
router.get("/destination/:id", async (req, res, next) => {
  try {
    await getPackageColumns();
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid destination id." });

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 12));
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT p.id)::int AS total
       FROM packages p
       WHERE p.destination_id = $1 OR $1 = ANY(p.destination_ids)`,
      [id]
    );
    const total      = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const result = await pool.query(
      `SELECT p.*,
              COALESCE(
                (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
                 FROM destinations dd
                 WHERE dd.id = ANY(${packageDestinationIdsSql})),
                d.name
              ) AS destination,
              COALESCE(AVG(r.rating), 0) AS calculated_rating,
              COUNT(r.id) AS review_count
       FROM packages p
       LEFT JOIN destinations d ON p.destination_id = d.id
       LEFT JOIN reviews r      ON p.id = r.package_id
       WHERE p.destination_id = $1 OR $1 = ANY(p.destination_ids)
       GROUP BY p.id, d.name ORDER BY p.id DESC
       LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );
    res.json({
      data:        result.rows.map(normalizePackageImages),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /category/:type  [PUBLIC]
// =============================================================================
router.get("/category/:type", async (req, res, next) => {
  try {
    await getPackageColumns();
    const type = String(req.params.type || "").toLowerCase().replace(/[^a-z0-9\s-]/g, "");
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 12));
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT p.id)::int AS total FROM packages p WHERE LOWER(p.package_type) LIKE $1`,
      [`%${type}%`]
    );
    const total      = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit);

    const result = await pool.query(
      `SELECT p.*,
              COALESCE(
                (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
                 FROM destinations dd
                 WHERE dd.id = ANY(${packageDestinationIdsSql})),
                d.name
              ) AS destination
       FROM packages p
       LEFT JOIN destinations d ON p.destination_id = d.id
       WHERE LOWER(p.package_type) LIKE $1
       ORDER BY p.id DESC
       LIMIT $2 OFFSET $3`,
      [`%${type}%`, limit, offset]
    );
    res.json({
      data:        result.rows.map(normalizePackageImages),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    });
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /:id  — Single package  [PUBLIC]   MUST BE AFTER all named routes
// =============================================================================
router.get("/:idOrSlug", async (req, res, next) => {
  try {
    await getPackageColumns();
    const param = req.params.idOrSlug;
    const isId = /^[0-9]+$/.test(param);
    const result = await pool.query(
      `SELECT p.*,
              COALESCE(
                (SELECT string_agg(dd.name, ', ' ORDER BY dd.name)
                 FROM destinations dd
                 WHERE dd.id = ANY(${packageDestinationIdsSql})),
                d.name
              ) AS destination
       FROM packages p
       LEFT JOIN destinations d ON p.destination_id = d.id
       WHERE ${isId ? "p.id = $1" : "p.slug = $1"}`,
      [isId ? parseInt(param) : param]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Package not found." });
    res.json(normalizePackageImages(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  PUT /:id  — Update package  [ADMIN]
// =============================================================================
router.put("/:id", requireAdmin, handleUpload(uploadPackageImages), async (req, res, next) => {
  try {
    requireIntId(req.params.id);
    const id   = parseInt(req.params.id);
    const cols = await getPackageColumns();

    const title          = get(req.body.title);
    const destination_id = get(req.body.destination_id);
    const destinationIds = normalizeDestinationIds(get(req.body.destination_ids));
    if (destination_id && destinationIds.length === 0) destinationIds.push(parseInt(destination_id, 10));
    const days           = get(req.body.days);
    const nights         = get(req.body.nights);
    const price          = get(req.body.price);
    const max_travelers  = get(req.body.max_travelers);
    const hotel_rating   = get(req.body.hotel_rating);
    const description    = get(req.body.description);
    const discount       = get(req.body.discount);
    const featured       = get(req.body.featured);
    const homepageSectionsRawPut = get(req.body.homepage_sections);
    const homepageSections = (() => {
      try { return homepageSectionsRawPut ? JSON.parse(homepageSectionsRawPut) : []; }
      catch { return []; }
    })();
    const package_type   = get(req.body.package_type);

    const parsedInclusions = parseJsonArrayField(get(req.body.inclusions), "inclusions");
    const parsedExclusions = parseJsonArrayField(get(req.body.exclusions), "exclusions");
    const parsedItinerary  = parseJsonArrayField(get(req.body.itinerary),  "itinerary");

    const cleanInclusions = parsedInclusions.filter((i) => typeof i === "string" && i.trim());
    const cleanExclusions = parsedExclusions.filter((i) => typeof i === "string" && i.trim());

    const setPairs = [
      ["title",          title],
      ["destination_id", destinationIds[0] || (destination_id ? parseInt(destination_id) : null)],
      ["days",           days            ? parseInt(days)             : null],
      ["nights",         nights          ? parseInt(nights)           : null],
      ["price",          price           ? parseInt(price)            : null],
      ["max_travelers",  max_travelers   ? parseInt(max_travelers)    : null],
      ["hotel_rating",   hotel_rating    ? parseFloat(hotel_rating)   : null],
      ["description",    description     || null],
      ["discount",       discount        ? parseInt(discount)         : 0],
      ["featured",       featured === "true" || featured === true],
      ["homepage_sections", homepageSections],
      ["package_type",   package_type    || null],
      ["inclusions",     cleanInclusions],
      ["exclusions",     cleanExclusions],
      ["itinerary",      JSON.stringify(parsedItinerary)],
    ];
    if (cols.includes("destination_ids")) setPairs.push(["destination_ids", destinationIds]);

    const slugInput = get(req.body.slug) || title;
    const slug = await ensureUniqueSlug(pool, "packages", slugInput, id);
    setPairs.push(["slug", slug]);

    const optional = {
      total_seats: get(req.body.total_seats) ? parseInt(get(req.body.total_seats)) : null,
      start_date:  get(req.body.start_date)  || null,
      end_date:    get(req.body.end_date)    || null,
    };
    for (const [col, val] of Object.entries(optional)) {
      if (cols.includes(col) && hasBodyKey(req.body, col)) setPairs.push([col, val]);
    }

    const existingImages = getExistingImages(req);
    const uploadedImages = getImageFiles(req).map((f) => f.filename);
    const imageNames     = uniqueImages([...existingImages, ...uploadedImages]);

    if (imageNames.length) {
      setPairs.push(["image", imageNames[0]]);
      if (cols.includes("images")) setPairs.push(["images", imageNames]);
    }

    const values    = setPairs.map(([, v]) => v);
    const setClause = setPairs.map(([col], i) => `${col}=$${i + 1}`).join(", ");
    values.push(id);

    const result = await pool.query(
      `UPDATE packages SET ${setClause} WHERE id=$${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Package not found." });
    res.json(normalizePackageImages(result.rows[0]));
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This URL slug is already in use. Edit the slug and try again." });
    }
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    requireIntId(req.params.id);
    const id = parseInt(req.params.id);

    await pool.query("DELETE FROM saved_packages WHERE package_id=$1", [id]).catch(() => {});
    await pool.query("DELETE FROM reviews      WHERE package_id=$1", [id]).catch(() => {});
    await pool.query("DELETE FROM bookings     WHERE package_id=$1", [id]).catch(() => {});
    await pool.query("DELETE FROM inquiries    WHERE package_id=$1", [id]).catch(() => {});

    const result = await pool.query("DELETE FROM packages WHERE id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Package not found." });
    res.json({ message: "Package deleted successfully.", deleted: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
