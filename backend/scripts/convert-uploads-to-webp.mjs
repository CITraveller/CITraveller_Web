#!/usr/bin/env node
/**
 * Safe legacy upload migration: converts .jpg/.jpeg/.png files in uploads/ to WebP
 * (max 1600x1200, quality 76) while KEEPING original files intact as backup, and
 * updates PostgreSQL filename references inside a single transaction.
 *
 * Usage (run inside citraveller_backend container or backend/ dir):
 *   Dry run (default, no files or DB rows modified):
 *     node scripts/convert-uploads-to-webp.mjs --dry-run
 *
 *   Apply (ALWAYS back up uploads/ and run pg_dump first!):
 *     node scripts/convert-uploads-to-webp.mjs --apply
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import pool from "../config/db.js";

const APPLY = process.argv.includes("--apply");
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");
const LEGACY_EXT_RE = /\.(jpe?g|png)$/i;

function fmtKB(bytes) {
  return `${Math.round(bytes / 1024).toLocaleString("en-US")} KB`;
}

async function main() {
  console.log(`\n=== CITraveller Legacy Upload -> WebP Migration (${APPLY ? "APPLY MODE" : "DRY RUN"}) ===`);
  console.log(`Upload directory: ${UPLOAD_DIR}`);

  if (!fs.existsSync(UPLOAD_DIR)) {
    console.error(`Upload directory not found: ${UPLOAD_DIR}`);
    process.exit(1);
  }

  const entries = fs.readdirSync(UPLOAD_DIR);
  const targets = entries.filter((name) => LEGACY_EXT_RE.test(name));
  console.log(`Found ${targets.length} legacy JPG/PNG files out of ${entries.length} total files.\n`);

  if (targets.length === 0) {
    console.log("Nothing to convert.");
    await pool.end().catch(() => {});
    return;
  }

  const renameMap = new Map();
  let totalBefore = 0;
  let totalAfter = 0;

  for (const oldName of targets) {
    const oldPath = path.join(UPLOAD_DIR, oldName);
    const stat = fs.statSync(oldPath);
    if (!stat.isFile()) continue;

    const parsed = path.parse(oldName);
    const newName = `${parsed.name}.webp`;
    const newPath = path.join(UPLOAD_DIR, newName);
    totalBefore += stat.size;

    if (APPLY) {
      if (!fs.existsSync(newPath)) {
        const tmp = `${newPath}.tmp`;
        await sharp(oldPath)
          .resize(1600, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 76, effort: 5 })
          .toFile(tmp);
        fs.renameSync(tmp, newPath);
      }
      const afterSize = fs.statSync(newPath).size;
      totalAfter += afterSize;
      renameMap.set(oldName, newName);
      console.log(`  [OK] ${oldName} (${fmtKB(stat.size)}) -> ${newName} (${fmtKB(afterSize)}) [original kept]`);
    } else {
      renameMap.set(oldName, newName);
      console.log(`  [DRY] Would convert ${oldName} (${fmtKB(stat.size)}) -> ${newName}`);
    }
  }

  console.log(`\nTotal original size: ${fmtKB(totalBefore)}`);
  if (APPLY) {
    const savedPct = totalBefore > 0 ? Math.round(((totalBefore - totalAfter) / totalBefore) * 100) : 0;
    console.log(`Total WebP size:     ${fmtKB(totalAfter)} (saved ~${savedPct}%)`);
  }

  // Update PostgreSQL references in a single transaction
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let totalUpdates = 0;

    for (const [oldName, newName] of renameMap.entries()) {
      const updates = [
        // packages: single image + images[] text array
        { sql: `UPDATE packages SET image = REPLACE(image, $1, $2) WHERE image LIKE '%' || $1 || '%'`, label: "packages.image" },
        { sql: `UPDATE packages SET images = ARRAY(SELECT REPLACE(elem, $1, $2) FROM unnest(images) AS elem) WHERE array_to_string(images, ',') LIKE '%' || $1 || '%'`, label: "packages.images" },
        // destinations: image_url, hero_image, mobile_hero_image, hero_slides, sub_destinations
        { sql: `UPDATE destinations SET image_url = REPLACE(image_url, $1, $2) WHERE image_url LIKE '%' || $1 || '%'`, label: "destinations.image_url" },
        { sql: `UPDATE destinations SET hero_image = REPLACE(hero_image, $1, $2) WHERE hero_image LIKE '%' || $1 || '%'`, label: "destinations.hero_image" },
        { sql: `UPDATE destinations SET mobile_hero_image = REPLACE(mobile_hero_image, $1, $2) WHERE mobile_hero_image LIKE '%' || $1 || '%'`, label: "destinations.mobile_hero_image" },
        { sql: `UPDATE destinations SET hero_slides = REPLACE(hero_slides::text, $1, $2)::jsonb WHERE hero_slides::text LIKE '%' || $1 || '%'`, label: "destinations.hero_slides" },
        { sql: `UPDATE destinations SET sub_destinations = REPLACE(sub_destinations::text, $1, $2)::jsonb WHERE sub_destinations::text LIKE '%' || $1 || '%'`, label: "destinations.sub_destinations" },
        // destination_gallery_images
        { sql: `UPDATE destination_gallery_images SET image_path = REPLACE(image_path, $1, $2) WHERE image_path LIKE '%' || $1 || '%'`, label: "destination_gallery_images.image_path" },
        // blogs
        { sql: `UPDATE blogs SET image = REPLACE(image, $1, $2) WHERE image LIKE '%' || $1 || '%'`, label: "blogs.image" },
        // promo_pages
        { sql: `UPDATE promo_pages SET hero_image = REPLACE(hero_image, $1, $2) WHERE hero_image LIKE '%' || $1 || '%'`, label: "promo_pages.hero_image" },
        // home_sections
        { sql: `UPDATE home_sections SET background_image = REPLACE(background_image, $1, $2) WHERE background_image LIKE '%' || $1 || '%'`, label: "home_sections.background_image" },
        // travel_guides
        { sql: `UPDATE travel_guides SET cover_image = REPLACE(cover_image, $1, $2) WHERE cover_image LIKE '%' || $1 || '%'`, label: "travel_guides.cover_image" },
        { sql: `UPDATE travel_guides SET content_json = REPLACE(content_json::text, $1, $2)::jsonb WHERE content_json::text LIKE '%' || $1 || '%'`, label: "travel_guides.content_json" },
      ];

      for (const u of updates) {
        try {
          const r = await client.query(u.sql, [oldName, newName]);
          if (r.rowCount > 0) {
            totalUpdates += r.rowCount;
            console.log(`  [DB ${APPLY ? "UPDATED" : "WOULD UPDATE"}] ${u.label}: ${r.rowCount} row(s) (${oldName} -> ${newName})`);
          }
        } catch {
          // Table/column may not exist in older schemas — skip safely
        }
      }
    }

    if (APPLY) {
      await client.query("COMMIT");
      console.log(`\nCommitted ${totalUpdates} DB reference update(s). Originals were preserved on disk.`);
    } else {
      await client.query("ROLLBACK");
      console.log(`\nDry run rolled back (${totalUpdates} DB reference update(s) would be applied). Run with --apply after backing up.`);
    }
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration error:", err.message);
  process.exit(1);
});
