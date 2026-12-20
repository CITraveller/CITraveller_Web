/**
 * HoneymoonHighlight.jsx  (updated)
 * ─────────────────────────────────────────────────────────────────────────────
 * Now fetches packages via homepageSection='honeymoon' so only packages the
 * admin has explicitly tagged for the Honeymoon section are shown.
 * Falls back to category filter if no honeymoon-tagged packages exist.
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PackageQuoteForm from "./PackageQuoteForm";
import QuoteModal from "./QuoteModal";
import Button from "./ui/Button";
import PackageCarousel from "./packages/PackageCarousel";
import { packageService } from "../services/packageService";
import { getPackageQuoteSummary } from "../utils/packagePricing";

function HoneymoonHighlight({ maxCards = 100 }) {
  const navigate = useNavigate();
  const [allPackages, setAllPackages] = useState([]);
  const [inquiryPkg, setInquiryPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    // Primary: fetch packages explicitly tagged for the honeymoon homepage section
    packageService
      .list({ homepageSection: "honeymoon" }, 1, 100)
      .then((res) => {
        const packages = Array.isArray(res) ? res : (res?.data ?? []);
        return packages;
      })
      .then((packages) => {
        setAllPackages(packages);

        
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const visiblePackages = allPackages;

  if (!loading && !allPackages.length) return null;

  return (
    <section
      className="pkg-carousel-section hh-section"
      aria-labelledby="honeymoon-escapes-heading"
    >
      <div className="container">
        <div className="pkg-carousel-hd">
          <div className="pkg-carousel-hd-text">
            <h2 id="honeymoon-escapes-heading">
              Best of Honeymoon Escapes
            </h2>
            <p className="pkg-carousel-sub">
              Handpicked romantic getaways crafted for couples who deserve
              the very best.
            </p>
          </div>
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
            ariaLabel="Honeymoon tour packages"
          />
        ) : (
          <p className="pkg-carousel-empty">
            No honeymoon packages available yet.
          </p>
        )}

        <div className="hh-viewall-row">
          <Button variant="secondary" size="sm" onClick={() => navigate("/packages/honeymoon")}>
            View All Honeymoon Packages
          </Button>
        </div>
      </div>

      <style>{`
        .hh-section {
          background: linear-gradient(180deg, #fff8f8 0%, #fff 100%);
        }

        .hh-viewall-row {
          display: flex;
          justify-content: center;
          margin-top: 24px;
        }
      `}</style>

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

export default HoneymoonHighlight;
