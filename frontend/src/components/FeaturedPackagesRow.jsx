/**
 * FeaturedPackagesRow.jsx  (updated)
 * ─────────────────────────────────────────────────────────────────────────────
 * Now accepts a `homepageSection` prop ('domestic' | 'international')
 * which is sent to the backend so only packages explicitly tagged for that
 * section are fetched — respecting the admin's per-section selections.
 *
 * Props:
 *   title            — Section heading
 *   subtitle         — Optional sub-heading
 *   homepageSection  — 'domestic' | 'international'   (NEW — preferred)
 *   destinationType  — 'Domestic' | 'International'   (legacy fallback kept)
 *   viewAllLabel     — CTA button text
 *   viewAllPath      — CTA button route
 *   maxCards         — max packages to show
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PackageQuoteForm from "./PackageQuoteForm";
import QuoteModal from "./QuoteModal";
import PackageCarousel from "./packages/PackageCarousel";
import { packageService } from "../services/packageService";
import { getPackageQuoteSummary } from "../utils/packagePricing";

function FeaturedPackagesRow({
  title,
  subtitle,
  homepageSection,          // NEW — 'domestic' | 'international'
  destinationType,          // legacy fallback
  viewAllLabel = "View All Tours",
  viewAllPath = "/tours",
  maxCards = 100,
}) {
  const navigate = useNavigate();
  const [allPackages, setAllPackages] = useState([]);
  const [inquiryPkg, setInquiryPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const filters = {};

    // Prefer the explicit homepageSection filter; fall back to legacy behaviour
    if (homepageSection) {
      filters.homepageSection = homepageSection;
    } else {
      filters.featured = "true";
      if (destinationType) filters.destinationType = destinationType;
    }

    setLoading(true);
    packageService
      .list(filters, 1, 100)
      .then((res) => {
        const packages = Array.isArray(res) ? res : (res?.data ?? []);
        setAllPackages(packages);

        
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [homepageSection, destinationType]);

  const visiblePackages = allPackages;

  if (!loading && !allPackages.length) return null;

  return (
    <section
      className="pkg-carousel-section"
      aria-labelledby={`featured-${homepageSection || destinationType || "all"}`}
    >
      <div className="container">
        <div className="pkg-carousel-hd">
          <div className="pkg-carousel-hd-text">
            <h2
              id={`featured-${homepageSection || destinationType || "all"}`}
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="pkg-carousel-sub">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            className="pkg-carousel-viewall"
            onClick={() => navigate(viewAllPath)}
          >
            {viewAllLabel} <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="pkg-carousel-loading" aria-live="polite">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="pkg-carousel-skeleton"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : visiblePackages.length > 0 ? (
          <PackageCarousel
            packages={visiblePackages}
            onGetQuote={setInquiryPkg}
            ariaLabel={title}
          />
        ) : (
          <p className="pkg-carousel-empty">
            No tours available for this destination.
          </p>
        )}
      </div>

      <QuoteModal
        open={Boolean(inquiryPkg)}
        packageSummary={getPackageQuoteSummary(inquiryPkg)}
        onClose={() => setInquiryPkg(null)}
      >
        {inquiryPkg && (
          <PackageQuoteForm
            packageName={inquiryPkg.title}
            packageId={inquiryPkg.id}
            destination={inquiryPkg.destination}
            onClose={() => setInquiryPkg(null)}
          />
        )}
      </QuoteModal>
    </section>
  );
}

export default FeaturedPackagesRow;
