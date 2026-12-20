/**
 * Single source of truth for verified brand facts and display copy hygiene.
 * Any claim marked TODO(owner-confirm) is tracked in /docs/open-questions.md.
 */
export const BRAND_FACTS = {
  // Unified across TrustRow.jsx and AboutUs.jsx (previously mismatched 9+ vs 10+)
  // TODO(owner-confirm): Verify exact years in business in docs/open-questions.md
  yearsExperience: "9+",
  yearsExperienceLabel: "9+ Years Industry Experience",
};

/**
 * Fix known spelling typos and duplicate consecutive stay segments in CMS display copy.
 */
export function normalizeDisplayCopy(text) {
  if (!text || typeof text !== "string") return text || "";
  let cleaned = text
    .replace(/\bThekk?addy\b/gi, "Thekkady")
    .replace(/\bAlleppy\b/gi, "Alleppey")
    .replace(/\bKerala Nature escape\b/g, "Kerala Nature Escape")
    .replace(/\bnot mentioned in includes\b/gi, "not mentioned in inclusions");

  // Deduplicate repeated comma-separated stay items like "1N Thekkady, 1N Thekkady"
  if (cleaned.includes(",")) {
    const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
    const deduped = [];
    for (const part of parts) {
      if (deduped.length === 0 || deduped[deduped.length - 1].toLowerCase() !== part.toLowerCase()) {
        deduped.push(part);
      }
    }
    cleaned = deduped.join(", ");
  }

  return cleaned.trim();
}

/**
 * Single source of truth for a package's hotel category/rating display.
 * Prevents contradicting hero badges (e.g., "4.5 star") vs day-wise 3-star hotels.
 * Prefers explicit itinerary hotel categories when present, falling back to pkg.hotel_rating.
 */
export function getHotelCategoryLabel(pkg, itinerary = []) {
  const dayStars = (Array.isArray(itinerary) ? itinerary : [])
    .map((d) => parseInt(d?.hotelCategory, 10))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);

  if (dayStars.length > 0) {
    const minStar = Math.min(...dayStars);
    const maxStar = Math.max(...dayStars);
    return minStar === maxStar ? `${minStar}-Star Stays` : `${minStar}–${maxStar}-Star Stays`;
  }

  const pkgRating = parseFloat(pkg?.hotel_rating);
  if (Number.isFinite(pkgRating) && pkgRating > 0) {
    return `${pkgRating.toFixed(1)}★ Rated Stays`;
  }

  return "";
}
