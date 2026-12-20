import { slugify } from "./slug.js";

/**
 * Returns a unique slug for the given table, appending -2, -3, … if needed.
 */
export async function ensureUniqueSlug(pool, table, rawSlug, excludeId = null) {
  const base = slugify(rawSlug);
  if (!base) {
    const err = new Error("A valid URL slug is required.");
    err.statusCode = 400;
    throw err;
  }

  let candidate = base;
  let suffix = 2;

  while (true) {
    const result = await pool.query(
      `SELECT id FROM ${table} WHERE slug = $1 AND ($2::int IS NULL OR id <> $2::int) LIMIT 1`,
      [candidate, excludeId]
    );
    if (result.rows.length === 0) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
    if (suffix > 200) {
      candidate = `${base}-${Date.now()}`;
      return candidate;
    }
  }
}
