import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { Phone } from "lucide-react";
import { uploadUrl } from "../../utils/imageUrl";
import { fallbackStaySummary, packageStaySummary } from "../../utils/staySummary";
import { normalizeDisplayCopy } from "../../constants/brand";
import Button from "../ui/Button";
import { trackContact } from "../../utils/tracking";

function uniquePackageImages(pkg) {
  return [
    ...(Array.isArray(pkg?.images) ? pkg.images : []),
    ...(Array.isArray(pkg?.gallery) ? pkg.gallery : []),
    pkg?.image,
  ]
    .filter(Boolean)
    .filter((image, index, images) => images.indexOf(image) === index);
}

/**
 * Vertical package card for horizontal carousels.
 * All carousel cards are below the fold → always lazy-load.
 */
export default function PackageCarouselCard({ pkg, onGetQuote }) {
  if (!pkg) return null;

  const price = parseInt(pkg.price, 10) || 0;
  const discounted = pkg.discount > 0 ? Math.round(price * (1 - pkg.discount / 100)) : null;
  const display = discounted ?? price;
  const savings = discounted ? price - discounted : 0;
  const images = uniquePackageImages(pkg);
  const staySummary = packageStaySummary(pkg) || fallbackStaySummary(pkg);
  const nights = Number(pkg.nights) || 0;
  const days = Number(pkg.days) || (nights ? nights + 1 : 0);
  const rating =
    pkg.review_count > 0
      ? parseFloat(pkg.calculated_rating).toFixed(1)
      : pkg.hotel_rating
        ? parseFloat(pkg.hotel_rating).toFixed(1)
        : null;

  const packageHref = `/package/${pkg.slug || pkg.id}`;

  return (
    <article className="pkg-carousel-card" role="listitem">
      <Link to={packageHref} className="pkg-carousel-card-img" aria-label={pkg.title || "View tour package"}>
        <div className="pkg-carousel-card-img-track">
          {images.map((image, index) => {
            const src = uploadUrl(image);
            return src ? (
              <img
                key={`${image || "package"}-${index}`}
                src={src}
                alt={pkg.title || "Tour package"}
                width="400"
                height="260"
                sizes="(max-width: 640px) 92vw, (max-width: 1180px) 32vw, 310px"
                loading="lazy"
                decoding="async"
              />
            ) : null;
          })}
        </div>
        {images.length > 1 && (
          <div className="pkg-carousel-card-dots" aria-hidden="true">
            {images.slice(0, 5).map((image, index) => (
              <span key={`${image}-${index}`} className={index === 0 ? "is-active" : ""} />
            ))}
          </div>
        )}
      </Link>
      <div className="pkg-carousel-card-body">
        <div className="pkg-carousel-card-title-row">
          <h3 className="pkg-carousel-card-title">
            <Link to={packageHref} style={{ color: "inherit", textDecoration: "none" }}>
              {normalizeDisplayCopy(pkg.title)}
            </Link>
          </h3>
          {(days || nights) && (
            <span className="pkg-carousel-card-duration-pill">
              {nights}N/{days}D
            </span>
          )}
        </div>
        {staySummary && (
          <div className="pkg-carousel-card-stays">
            {staySummary}
          </div>
        )}
        <div className="pkg-carousel-card-meta">
          {rating && (
            <span className="pkg-carousel-card-rating">
              <FaStar aria-hidden="true" />
              {rating}
            </span>
          )}
          {rating && <span className="pkg-carousel-card-meta-sep" aria-hidden="true">|</span>}
          <span className="pkg-carousel-card-dur">
            {days} days / {nights} nights
          </span>
        </div>
        <div className="pkg-carousel-card-price-row">
          <div>
            <span className="pkg-carousel-card-price-new">Rs. {display.toLocaleString("en-IN")}</span>
            {discounted != null && pkg.discount > 0 && (
              <span className="pkg-carousel-card-price-old">Rs. {price.toLocaleString("en-IN")}</span>
            )}
            <span className="pkg-carousel-card-price-pp"> / person</span>
          </div>
          {savings > 0 && (
            <span className="pkg-carousel-card-save">Save Rs. {savings.toLocaleString("en-IN")}</span>
          )}
        </div>
        <div className="trip-card-actions">
          <Button
            className="trip-card-callback-btn"
            onClick={(e) => {
              e.stopPropagation();
              onGetQuote?.(pkg);
            }}
          >
            Get a Callback
          </Button>
          <a
            href="tel:+917030306620"
            className="trip-card-call-btn"
            aria-label={`Call about ${normalizeDisplayCopy(pkg.title)}`}
            onClick={(e) => {
              e.stopPropagation();
              trackContact({ channel: "trip_card_call", contentName: pkg.title });
            }}
          >
            <Phone size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
