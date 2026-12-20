// services/quotationService.js
import pool from "../config/db.js";
import logger from "../utils/logger.js";

// ── Pricing Engine ────────────────────────────────────────────────────────────

/**
 * Find the correct pricing slab for a given pax count, hotel category, and season.
 * Falls back gracefully: season → standard, then any slab for that hotel category.
 */
export async function getPricingSlab(packageId, totalPax, hotelCategory, season = "standard") {
  // 1st: exact match on season
  let result = await pool.query(
    `SELECT * FROM package_pricing
     WHERE package_id = $1
       AND $2 BETWEEN min_pax AND max_pax
       AND LOWER(hotel_category) = LOWER($3)
       AND season = $4
     ORDER BY min_pax
     LIMIT 1`,
    [packageId, totalPax, hotelCategory, season]
  );

  // 2nd: fallback to 'standard' season
  if (result.rows.length === 0) {
    result = await pool.query(
      `SELECT * FROM package_pricing
       WHERE package_id = $1
         AND $2 BETWEEN min_pax AND max_pax
         AND LOWER(hotel_category) = LOWER($3)
         AND season = 'standard'
       ORDER BY min_pax
       LIMIT 1`,
      [packageId, totalPax, hotelCategory]
    );
  }

  // 3rd: fallback — any slab closest to pax count for that hotel category
  if (result.rows.length === 0) {
    result = await pool.query(
      `SELECT * FROM package_pricing
       WHERE package_id = $1
         AND LOWER(hotel_category) = LOWER($2)
       ORDER BY ABS(min_pax - $3), season = 'standard' DESC
       LIMIT 1`,
      [packageId, hotelCategory, totalPax]
    );
  }

  return result.rows[0] || null;
}

/**
 * Return all pricing slabs for a package (used to show preview grid in UI).
 */
export async function getAllSlabs(packageId) {
  const result = await pool.query(
    `SELECT * FROM package_pricing
     WHERE package_id = $1
     ORDER BY hotel_category, season, min_pax`,
    [packageId]
  );
  return result.rows;
}

/**
 * Upsert a pricing slab (admin save).
 */
export async function upsertSlab(packageId, slab) {
  const { min_pax, max_pax, hotel_category, season, base_price_pp } = slab;
  const result = await pool.query(
    `INSERT INTO package_pricing (package_id, min_pax, max_pax, hotel_category, season, base_price_pp)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (package_id, min_pax, max_pax, hotel_category, season)
     DO UPDATE SET base_price_pp = EXCLUDED.base_price_pp, updated_at = NOW()
     RETURNING *`,
    [packageId, min_pax, max_pax, hotel_category, season, base_price_pp]
  );
  return result.rows[0];
}

export async function deleteSlab(slabId) {
  await pool.query(`DELETE FROM package_pricing WHERE id = $1`, [slabId]);
}

// ── Quotation Data Builder ────────────────────────────────────────────────────

/**
 * Calculate pricing for a quotation request.
 * Returns { slab, basePricePP, markupAmount, finalPricePP, totalPax, totalPrice, hasCustomPrice }
 */
export function calculatePricing({
  slab,
  adults,
  children,
  childrenBelow5 = 0,
  markup,
  customPricePP,
  customAdultPricePP,
  childAbove5PricePP,
}) {
  const chargeableChildren = Math.max(parseInt(children) || 0, 0);
  const complimentaryChildren = Math.max(parseInt(childrenBelow5) || 0, 0);
  const adultCount = Math.max(parseInt(adults) || 1, 1);
  const totalPax = adultCount + chargeableChildren;
  const totalTravellers = totalPax + complimentaryChildren;
  const adultOverride = parseFloat(customAdultPricePP) || parseFloat(customPricePP) || 0;
  const childPricePP = parseFloat(childAbove5PricePP) || 0;

  if (adultOverride > 0) {
    const finalPricePP = Math.round(adultOverride * (1 + markup / 100));
    const childTotal = childPricePP * chargeableChildren;
    return {
      slab: null,
      basePricePP: adultOverride,
      markupAmount: finalPricePP - adultOverride,
      finalPricePP,
      totalPax,
      totalTravellers,
      adultCount,
      chargeableChildren,
      complimentaryChildren,
      childPricePP,
      childTotal,
      totalPrice: (finalPricePP * adultCount) + childTotal,
      hasCustomPrice: true,
    };
  }

  if (!slab) return null;

  const basePricePP = parseFloat(slab.base_price_pp);
  const markupAmount = Math.round((basePricePP * markup) / 100);
  const finalPricePP = basePricePP + markupAmount;
  const finalChildPricePP = childPricePP > 0 ? childPricePP : finalPricePP;

  return {
    slab,
    basePricePP,
    markupAmount,
    finalPricePP,
    totalPax,
    totalTravellers,
    adultCount,
    chargeableChildren,
    complimentaryChildren,
    childPricePP: finalChildPricePP,
    childTotal: finalChildPricePP * chargeableChildren,
    totalPrice: (finalPricePP * adultCount) + (finalChildPricePP * chargeableChildren),
    hasCustomPrice: false,
  };
}

/**
 * Fetch full package data for quotation generation.
 */
export async function getPackageForQuotation(packageId) {
  const result = await pool.query(
    `SELECT p.*, d.name AS destination_name, d.country AS destination_country
     FROM packages p
     LEFT JOIN destinations d ON p.destination_id = d.id
     WHERE p.id = $1`,
    [packageId]
  );
  if (result.rows.length === 0) {
    const err = new Error("Package not found.");
    err.statusCode = 404;
    throw err;
  }
  const pkg = result.rows[0];

  // Parse JSON fields safely
  const parseJSON = (v, fallback = []) => {
    if (!v) return fallback;
    if (typeof v === "object") return v;
    try { return JSON.parse(v); } catch { return fallback; }
  };

  pkg.inclusions = parseJSON(pkg.inclusions, []);
  pkg.exclusions = parseJSON(pkg.exclusions, []);
  pkg.itinerary  = parseJSON(pkg.itinerary, []);

  // Normalize images array
  const imgs = parseJSON(pkg.images, []);
  pkg.images = [...new Set([...imgs, pkg.image].filter(Boolean))].slice(0, 4);

  return pkg;
}

// ── Terms & Conditions (default) ──────────────────────────────────────────────
export const DEFAULT_TERMS = [
  "All bookings are subject to availability at the time of confirmation.",
  "Hotel check-in/check-out will be as per hotel policy. Early check-in and late check-out are subject to availability.",
  "Sightseeing and transfers are subject to weather, road, and local conditions.",
  "Any additional services or changes in itinerary will be chargeable extra.",
  "Hotels mentioned are subject to availability. Similar category hotels may be provided if required.",
  "Package rates are valid only for the mentioned travel period and selected package details.",
  "Guests are requested to follow transfer and sightseeing timings provided by the driver/local representative.",
  "CITraveller is not responsible for delays, cancellations, losses, accidents, natural calamities, or circumstances beyond company control.",
  "Any increase in taxes, fuel charges, entrance fees, or government levies will be chargeable extra.",
  "No refund will be applicable for any unused services during the tour.",
  "All disputes are subject to Aurangabad Jurisdiction only.",
];
