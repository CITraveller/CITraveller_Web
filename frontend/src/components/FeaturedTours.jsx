import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import PackageQuoteForm from "./PackageQuoteForm";
import QuoteModal from "./QuoteModal";
import Button from "./ui/Button";
import Heading from "./ui/Heading";
import Section from "./ui/Section";
import { packageService } from "../services/packageService";
import { uploadUrl } from "../utils/imageUrl";
import { getPackageQuoteSummary } from "../utils/packagePricing";

function TourCard({ pkg, onGetQuote }) {
  const navigate = useNavigate();
  if (!pkg) return null;

  const price = parseInt(pkg.price) || 0;
  const discountedPrice =
    pkg.discount > 0 ? Math.round(price * (1 - pkg.discount / 100)) : null;
  const displayPrice = discountedPrice ?? price;
  const rating =
    pkg.review_count > 0
      ? parseFloat(pkg.calculated_rating).toFixed(1)
      : pkg.hotel_rating
      ? parseFloat(pkg.hotel_rating).toFixed(1)
      : "0.0";

  return (
    <div className="ft-card" onClick={() => navigate(`/package/${pkg.slug || pkg.id}`)}>
      <div className="ft-card-img">
        <img src={uploadUrl(pkg.image)} alt={pkg.title} />
        {pkg.discount > 0 && (
          <span className="ft-badge">-{pkg.discount}% OFF</span>
        )}
      </div>

      <div className="ft-card-body">
        <h3 className="ft-card-title">{pkg.title}</h3>

        <div className="ft-detail-list">
          <div className="ft-detail-item">
            <span>Duration</span>
            <strong>{pkg.days} days</strong>
          </div>
          <div className="ft-detail-item">
            <span>Rating</span>
            <strong className="ft-rating">
              <FaStar aria-hidden="true" />
              {rating}
            </strong>
          </div>
        </div>

        <div className="ft-price-row">
          {pkg.discount > 0 && (
            <span className="ft-price-old">
              From Rs. {price.toLocaleString("en-IN")}
            </span>
          )}
          <span className="ft-price-main">
            Rs. {displayPrice.toLocaleString("en-IN")}
          </span>
          <span className="ft-price-per">per person</span>
        </div>

        <button
          type="button"
          className="ft-quote-btn"
          onClick={(event) => {
            event.stopPropagation();
            onGetQuote(pkg);
          }}
        >
          Get Quote
        </button>
      </div>
    </div>
  );
}

function FeaturedTours() {
  const navigate = useNavigate();
  const [allPackages, setAllPackages] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [inquiryPkg, setInquiryPkg] = useState(null);

  useEffect(() => {
    // Fetch ONLY packages marked as featured by admin
    packageService
      .list({ featured: "true" }, 1, 100)
      .then((res) => {
        // API may return { data, pagination } or a plain array
        const packages = Array.isArray(res) ? res : (res?.data ?? []);
        setAllPackages(packages);

        const destMap = new Map();
        packages.forEach((pkg) => {
          if (pkg.destination && !destMap.has(pkg.destination)) {
            destMap.set(pkg.destination, true);
          }
        });
        const destList = [...destMap.keys()].slice(0, 5);
        setTabs(destList);
        if (destList.length > 0) setActiveTab(destList[0]);
      })
      .catch((err) => console.error(err));
  }, []);

  const visiblePackages = activeTab
    ? allPackages
        .filter((pkg) => pkg.destination?.toLowerCase() === activeTab.toLowerCase())
        .slice(0, 3)
    : allPackages.slice(0, 3);

  return (
    <Section variant="white" className="featured-tours-section">
      <div className="ft-header-row">
        <Heading
          title="Featured Tours"
          subtitle="Handpicked tours loved by thousands of travellers."
        />
      </div>

      <div className="ft-tab-row">
        <div className="ft-tabs">
          {tabs.map((dest) => (
            <button
              key={dest}
              className={`ft-tab${activeTab === dest ? " ft-tab-active" : ""}`}
              onClick={() => setActiveTab(dest)}
              type="button"
            >
              {dest}
            </button>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate("/tours")}>
          View All Tours
        </Button>
      </div>

      {visiblePackages.length > 0 ? (
        <div className="ft-cards-grid">
          {visiblePackages.map((pkg) => (
            <TourCard key={pkg.id} pkg={pkg} onGetQuote={setInquiryPkg} />
          ))}
        </div>
      ) : (
        <p className="ft-empty">No tours available yet.</p>
      )}

      <style>{`
        .featured-tours-section {
          padding: 32px 0 44px;
        }

        .featured-tours-section .ds-heading {
          margin-bottom: 16px;
        }

        .ft-tab-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 0 0 18px;
          flex-wrap: wrap;
        }

        .ft-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .ft-tab {
          padding: 8px 20px;
          border-radius: 999px;
          border: 1.5px solid var(--color-border-light);
          background: #fff;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          color: var(--color-text-dark);
          transition: background 0.18s, border-color 0.18s, color 0.18s;
        }

        .ft-tab:hover {
          border-color: #aaa;
        }

        .ft-tab-active {
          background: var(--color-text-dark);
          color: #fff;
          border-color: var(--color-text-dark);
        }

        .ft-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 455px));
          gap: 16px;
          justify-content: start;
        }

        .ft-card {
          display: flex;
          min-height: 168px;
          border: 1.5px solid var(--color-border-light);
          border-radius: 12px;
          overflow: hidden;
          background: #fff;
          cursor: pointer;
          transition: box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
        }

        .ft-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.09);
          border-color: #d6e0ea;
        }

        .ft-card-img {
          position: relative;
          width: 40%;
          min-width: 145px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .ft-card-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .ft-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: #e85d04;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 7px;
          border-radius: 3px;
          text-transform: uppercase;
          line-height: 1.3;
        }

        .ft-card-body {
          flex: 1;
          min-width: 0;
          padding: 14px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 9px;
        }

        .ft-card-title {
          margin: 0;
          font-size: 15.5px;
          font-weight: 700;
          line-height: 1.35;
          color: var(--color-text-dark);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ft-detail-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }

        .ft-detail-item {
          display: grid;
          gap: 4px;
        }

        .ft-detail-item span {
          color: var(--color-text-light);
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .ft-detail-item strong {
          color: var(--color-text-dark);
          font-size: 13px;
          font-weight: 700;
        }

        .ft-rating {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .ft-rating svg {
          color: #ffa500;
          font-size: 12px;
        }

        .ft-price-row {
          display: grid;
          justify-items: start;
          gap: 2px;
        }

        .ft-price-old {
          font-size: 12px;
          color: var(--color-text-light);
          text-decoration: line-through;
        }

        .ft-price-main {
          font-size: 17px;
          font-weight: 800;
          color: var(--color-text-dark);
        }

        .ft-price-per {
          font-size: 12px;
          color: var(--color-text-light);
        }

        .ft-quote-btn {
          width: fit-content;
          min-width: 96px;
          padding: 8px 16px;
          align-self: flex-start;
          border-radius: 999px;
          border: 1.5px solid #e09b00;
          background: linear-gradient(135deg, #ffd700, #ffa500);
          color: #000;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .ft-quote-btn:hover {
          filter: brightness(1.04);
          box-shadow: 0 8px 18px rgba(255, 165, 0, 0.22);
        }

        .ft-empty {
          color: var(--color-text-light);
          padding: 28px 0;
          font-size: 15px;
        }

        @media (max-width: 1180px) {
          .ft-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 455px));
          }
        }

        @media (max-width: 900px) {
          .ft-cards-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 520px) {
          .ft-card {
            flex-direction: column;
          }

          .ft-card-img {
            width: 100%;
            height: 170px;
          }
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
    </Section>
  );
}

export default FeaturedTours;
