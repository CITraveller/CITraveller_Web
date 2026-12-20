import { bestImage } from "./imageUrl";

/**
 * Format a number as Indian Rupees, e.g. 338450 -> "₹3,38,450".
 */
export function formatINR(value) {
  const num = Math.round(Number(value || 0));
  return `₹${num.toLocaleString("en-IN")}`;
}

/**
 * Build the small package summary (image, title, price, savings) shown at
 * the top of the "Get Quote" modal. Used by the card-triggered quote flows
 * (featured rows, honeymoon highlights, tour/category listing pages) where
 * only pkg.price / pkg.discount are available — no coupon UI exists there.
 *
 * PackageDetailsPage has its own coupon-aware pricing (appliedCoupon /
 * finalPrice), so it builds its summary object directly instead of using
 * this helper, to avoid duplicating that logic.
 */
export function getPackageQuoteSummary(pkg) {
  if (!pkg) return null;

  const price = parseInt(pkg.price, 10) || 0;
  const discount = Number(pkg.discount) || 0;
  const finalPrice = discount > 0 ? Math.round(price * (1 - discount / 100)) : price;
  const hasDiscount = discount > 0 && finalPrice < price;

  return {
    image: bestImage(pkg),
    title: pkg.title || "",
    price: formatINR(finalPrice),
    originalPrice: hasDiscount ? formatINR(price) : null,
    savingsLabel: hasDiscount ? `SAVE ${formatINR(price - finalPrice)}` : null,
  };
}
