/**
 * Converts a string to a URL-friendly slug.
 * e.g. "Goa & Beaches!" → "goa-and-beaches"
 */
export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");
}
