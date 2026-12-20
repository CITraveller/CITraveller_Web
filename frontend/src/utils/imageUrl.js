import { API_BASE_URL } from "../app/config";

/**
 * Build the full URL for a backend-uploaded image.
 * Returns an empty string if no filename is given so <img src=""> is avoided.
 */
function normalizeHost(url) {
  return String(url).replace(/^https?:\/\/citraveller\.com(?=\/|$)/i, "https://www.citraveller.com");
}

export function uploadUrl(filename) {
  if (!filename) return "";
  if (/^data:/i.test(filename)) return filename;
  if (/^https?:\/\//i.test(filename)) return normalizeHost(filename);
  const base = normalizeHost(API_BASE_URL || "");
  if (filename.startsWith("/uploads/")) return `${base}${filename}`;
  return `${base}/uploads/${filename}`;
}

/**
 * Build a srcSet string for a backend-uploaded image.
 * Uses the same URL for all widths (the backend serves at full res),
 * but provides the hint so browsers can pick the right size once a CDN
 * or image proxy is added that supports width-based resizing via ?w= params.
 *
 * Usage:
 *   <img src={uploadUrl(img)} srcSet={uploadSrcSet(img)} sizes="..." />
 */
export function uploadSrcSet(filename) {
  if (!filename) return undefined;
  const base = uploadUrl(filename);
  if (!base) return undefined;
  // When a CDN/image proxy is active, swap the URL builder here to add ?w= params.
  // For now we emit a single-URL srcSet which tells the browser the intrinsic width.
  return `${base} 1x`;
}

/**
 * Return the best available image URL, preferring the first element of an
 * images/gallery array, falling back to a plain image field.
 */
export function bestImage(pkg) {
  const candidates = [
    ...(Array.isArray(pkg?.images) ? pkg.images : []),
    ...(Array.isArray(pkg?.gallery) ? pkg.gallery : []),
    pkg?.image,
  ].filter(Boolean);
  return candidates.length ? uploadUrl(candidates[0]) : "";
}
