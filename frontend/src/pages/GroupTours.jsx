import "../styles/PackageCarousel.css";
import groupToursHero from "../assets/group-tours-hero.webp";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Users,
  Wallet,
  ShieldCheck,
  MapPinned,
  BadgeCheck,
  UserCheck,
} from "lucide-react";
import { packageService } from "../services/packageService";
import PackageCarouselCard from "../components/packages/PackageCarouselCard";
import QuoteModal from "../components/QuoteModal";
import PackageQuoteForm from "../components/PackageQuoteForm";
import { getPackageQuoteSummary } from "../utils/packagePricing";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";

// ---------------------------------------------------------------------------
// Live data: packages tagged with "group_tours_domestic" / "group_tours_international"
// via the admin HomepageSectionsSelector on the Add/Edit Package screens.
// Cards reuse the exact same PackageCarouselCard used elsewhere on the site.
// ---------------------------------------------------------------------------

const CATEGORIES = [
  { label: "Domestic Tour Packages in India", to: "/domestic-destinations" },
  { label: "International Holiday Packages", to: "/international-destinations" },
  { label: "Honeymoon Tour Packages", to: "/tours" },
  { label: "Group Tours & Fixed Departures", to: "/group-tours" },
  { label: "Customized Travel Packages", to: "/tours" },
  { label: "Corporate Travel Solutions", to: "/corporate-travel" },
];

const WHY_ITEMS = [
  { icon: UserCheck, title: "Experienced Tour Leaders", text: "Travel with friendly and professional tour leaders." },
  { icon: MapPinned, title: "Handpicked Itineraries", text: "Well-planned tours cover the best attractions." },
  { icon: BadgeCheck, title: "Best Value Guarantee", text: "Quality stays, meals & transport at the best prices." },
  { icon: ShieldCheck, title: "Safe & Hassle Free Travel", text: "Your safety & comfort are our top priorities." },
];

function openQuoteModal() {
  window.dispatchEvent(new Event("openQuoteModal"));
}

function GroupTours() {
  const [inquiryPkg, setInquiryPkg] = useState(null);
  const [filter, setFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(6);
  const [expanded, setExpanded] = useState(false);
  const [domesticTours, setDomesticTours] = useState([]);
  const [internationalTours, setInternationalTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      packageService.listPaginated({ homepageSection: "group_tours_domestic" }, 1, 100),
      packageService.listPaginated({ homepageSection: "group_tours_international" }, 1, 100),
    ])
      .then(([domestic, international]) => {
        if (cancelled) return;
        setDomesticTours((domestic?.data || []).map((p) => ({ ...p, category: "domestic" })));
        setInternationalTours((international?.data || []).map((p) => ({ ...p, category: "international" })));
      })
      .catch(() => {
        if (!cancelled) {
          setDomesticTours([]);
          setInternationalTours([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allTours = [...domesticTours, ...internationalTours];
  const filteredTours =
    filter === "all" ? allTours : filter === "domestic" ? domesticTours : internationalTours;
  const visibleTours = filteredTours.slice(0, visibleCount);
  const hasMore = filteredTours.length > visibleCount;
  const destinationsLoading = loading;

  const handleFilterChange = (key) => {
    setFilter(key);
    setVisibleCount(6);
  };

  return (
    <div className="group-tours-page">
      <SeoHead
        title="Group Tours & Fixed Departures — India & International"
        description="Join curated domestic and international group tours with experienced tour leaders, handpicked stays, and transparent pricing from CITraveller."
        path="/group-tours"
        imageAlt="CITraveller Group Tours and Fixed Departures"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Group Tours", path: "/group-tours" },
          ]),
        ]}
      />
      {/* ---------------- Hero ---------------- */}
      <section className="seo-hero seo-hero-compact">
        <img src={groupToursHero} alt="Group of travelers on a tour" />
        <div className="seo-hero-overlay" aria-hidden="true" />
        <div className="seo-hero-content">
          <p className="grouptour-breadcrumb">
            <Link to="/">Home</Link> <span>›</span> <span>Group Tours</span>
          </p>
          <h1>
            Group <span style={{ color: "#FFA500" }}>Tours</span>
          </h1>
          <p>
            Explore handpicked group tour packages with like-minded travelers and make
            unforgettable memories together.
          </p>
          <div className="grouptour-hero-trust">
            <span><Users size={16} /> Expert Tour Leaders</span>
            <span><Wallet size={16} /> Great Value for Money</span>
            <span><ShieldCheck size={16} /> Safe &amp; Comfortable Travel</span>
          </div>
        </div>
      </section>

      <div className="seo-content">
        {/* ---------------- Popular group tours ---------------- */}
        <section className="seo-section" id="popular-group-tours">
          <div className="grouptour-tours-header">
            <div>
              <p className="seo-eyebrow">Explore Together</p>
              <h2 style={{ margin: "0 0 6px", fontSize: "clamp(22px, 3vw, 28px)" }}>
                Our Popular <span style={{ color: "#FFA500" }}>Group Tours</span>
              </h2>
              <p style={{ margin: 0, color: "var(--color-text-light)", fontSize: 14 }}>
                Join our scheduled group departures to top destinations across India and around
                the world.
              </p>
            </div>
            <div className="grouptour-tabs">
              {[
                { key: "all", label: "All Tours" },
                { key: "domestic", label: "Domestic" },
                { key: "international", label: "International" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`grouptour-tab ${filter === tab.key ? "is-active" : ""}`}
                  onClick={() => handleFilterChange(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {destinationsLoading ? (
            <div className="seo-package-skeleton" style={{ borderRadius: 8 }} />
          ) : visibleTours.length === 0 ? null : (
            <div className="seo-package-grid">
              {visibleTours.map((pkg) => (
                <PackageCarouselCard key={pkg.id} pkg={pkg} onGetQuote={setInquiryPkg} />
              ))}
            </div>
          )}

          {hasMore && (
            <div style={{ textAlign: "center", marginTop: 26 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setVisibleCount(filteredTours.length)}
              >
                View All Group Tours
              </button>
            </div>
          )}
        </section>
      </div>

      {/* ---------------- Why travel with us ---------------- */}
      <section className="grouptour-why-band">
        <div className="seo-content grouptour-why-inner">
          <div className="grouptour-why-copy">
            <p className="seo-eyebrow">Why Travel With Us</p>
            <h2>
              Group Travel Made <span style={{ color: "#FFA500" }}>Better</span>
            </h2>
            <p>We take care of everything so you can focus on creating memories.</p>
            <button type="button" className="btn btn-secondary" onClick={openQuoteModal}>
              Plan Your Group Trip <Send size={16} />
            </button>
          </div>
          <div className="grouptour-why-grid">
            {WHY_ITEMS.map((item) => (
              <div className="grouptour-why-item" key={item.title}>
                <div className="grouptour-why-icon">
                  <item.icon size={22} strokeWidth={1.8} />
                </div>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Bottom CTA ---------------- */}
      <section className="grouptour-cta-band" style={{ backgroundImage: `url(${groupToursHero})` }}>
        <div className="grouptour-cta-inner">
          <h2>
            Travel Together, <span style={{ color: "#FFA500" }}>Create Memories Forever</span>
          </h2>
          <p>Book your seat in our upcoming group departures.</p>
          <button type="button" className="btn btn-primary" onClick={openQuoteModal}>
            Enquire Now <Send size={16} />
          </button>
        </div>
      </section>

      {/* ---------------- Group Tours SEO Content ---------------- */}
      <section className="grouptour-seo-section">
        <div className="grouptour-seo-inner">

          <div className="grouptour-seo-content">
            <p className="grouptour-seo-eyebrow">EXPLORE TOGETHER</p>

            <h2>
              Discover the Best Group Tour Packages with CITraveller — Celebrate India Traveller
            </h2>

            <p>
              Traveling is always better when shared! Our Group Tours are designed for explorers
              who love to discover new destinations with like-minded people while enjoying great
              value, comfort, and unforgettable experiences.
            </p>

            <p>
              From serene beaches and majestic mountains to vibrant cities and cultural escapes,
              we offer a wide range of group tour packages in India and abroad with expert planning
              and best prices. Every departure is handled end-to-end — accommodation, transport,
              sightseeing and a dedicated tour leader — so you can simply show up and enjoy the
              journey.
            </p>

            <span className="grouptour-seo-read">− Read Less</span>
          </div>

          <aside className="grouptour-categories">
            <h3>Popular Travel Categories</h3>

            <a href="/domestic-tour-packages">Domestic Tour Packages in India</a>
            <a href="/international-tour-packages">International Holiday Packages</a>
            <a href="/honeymoon-packages">Honeymoon Tour Packages</a>
            <a href="/group-tours">Group Tours &amp; Fixed Departures</a>
            <a href="/customized-tour-packages">Customized Travel Packages</a>
            <a href="/corporate-travel">Corporate Travel Solutions</a>
          </aside>

        </div>
      </section>


      {/* ---------------- Package Get Quote Modal ---------------- */}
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
    </div>
  );
}

export default GroupTours;
