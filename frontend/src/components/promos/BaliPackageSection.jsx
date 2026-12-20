import { useEffect, useRef, useState } from "react";
import { packageService } from "../../services/packageService";
import Button from "../ui/Button";
import PackageCarousel from "../packages/PackageCarousel";
import "../../styles/PackageCarousel.css";

/**
 * Horizontal package row for promo pages (same card design as homepage sections).
 */
export default function BaliPackageSection({
  title,
  subtitle,
  headingId,
  carouselId,
  filters,
  onGetQuote,
  hideWhenEmpty = true,
  showEmptyState = false,
  onGetCustomQuote,
}) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    packageService
      .listPaginated(filters, 1, 12)
      .then(({ data }) => {
        if (active) setPackages(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setError("Unable to load packages right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    filters.destination,
    filters.featured,
    filters.category,
    filters.packageType,
  ]);

  if (!loading && !error && packages.length === 0 && hideWhenEmpty) {
    return null;
  }

  return (
    <section
      className="bali-section bali-pkgs-section pkg-carousel-section"
      aria-labelledby={headingId}
    >
      <div className="container">
        <div className="pkg-carousel-hd bali-section-hd--left">
          <div className="pkg-carousel-hd-text">
            <h2 id={headingId}>{title}</h2>
            {subtitle ? <p className="pkg-carousel-sub bali-section-sub--left">{subtitle}</p> : null}
          </div>
        </div>

        {loading && (
          <div className="pkg-carousel-loading" aria-live="polite">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="pkg-carousel-skeleton" aria-hidden="true" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="bali-pkg-error" role="alert">
            <p>{error}</p>
            <Button size="sm" variant="secondary" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        )}

        {!loading && !error && packages.length === 0 && showEmptyState && (
          <div className="bali-pkg-empty">
            <p className="bali-pkg-empty-icon">🌴</p>
            <h3>New packages dropping soon!</h3>
            <p>Contact our experts to get a custom quote tailored just for you.</p>
            {onGetCustomQuote && (
              <Button onClick={onGetCustomQuote}>Get a Custom Quote</Button>
            )}
          </div>
        )}

        {!loading && !error && packages.length > 0 && (
          <div id={carouselId}>
            <PackageCarousel packages={packages} onGetQuote={onGetQuote} ariaLabel={title} />
          </div>
        )}
      </div>
    </section>
  );
}
