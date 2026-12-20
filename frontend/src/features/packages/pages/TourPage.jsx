import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Hero from "../../../components/Hero";
import Filter from "../../../components/TourFilter";
import PackageQuoteForm from "../../../components/PackageQuoteForm";
import PackageHorizontalCard from "../../../components/PackageHorizontalCard";
import QuoteModal from "../../../components/QuoteModal";
import Button from "../../../components/ui/Button";
import Pagination from "../../../components/ui/Pagination";
import { FaSlidersH, FaTimes } from "react-icons/fa";
import "../../../pages/destination/DestinationDetails.css";
import { packageService } from "../../../services/packageService";
import { categoryService } from "../../../services/categoryService";
import { useDebounce } from "../../../hooks/useDebounce";
import SeoHead from "../../../seo/SeoHead";
import { breadcrumbSchema } from "../../../seo/schema";
import { getPackageQuoteSummary } from "../../../utils/packagePricing";
import { SITE_URL } from "../../../seo/destinationClusters";

const PAGE_SIZE = 12;

const Tour = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages]           = useState([]);
  const [pagination, setPagination]       = useState(null);
  const [page, setPage]                   = useState(1);
  const [search, setSearch]               = useState(() => searchParams.get("q") || searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get("destination") || "");
  const [minPrice, setMinPrice]           = useState(() => searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice]           = useState(() => searchParams.get("maxPrice") || "");
  const [selectedDuration, setSelectedDuration] = useState(() => searchParams.get("duration") || "");
  const [selectedStyle, setSelectedStyle] = useState(() => searchParams.get("category") || searchParams.get("style") || "");
  const [sortBy, setSortBy]               = useState("recommended");
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [inquiryPkg, setInquiryPkg]       = useState(null);
  const [categories, setCategories]       = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState("");

  const debouncedSearch   = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  // Sync external URL query param changes (e.g. navigating from homepage search or SearchAction)
  useEffect(() => {
    const qParam = searchParams.get("q") || searchParams.get("search") || "";
    const destParam = searchParams.get("destination") || "";
    const catParam = searchParams.get("category") || searchParams.get("style") || "";
    if (qParam !== search) setSearch(qParam);
    if (destParam !== selectedCategory) setSelectedCategory(destParam);
    if (catParam !== selectedStyle) setSelectedStyle(catParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    categoryService
      .list()
      .then((data) => {
        const names = Array.isArray(data) ? data.map((cat) => cat.name).filter(Boolean) : [];
        setCategories(names);
      })
      .catch((err) => console.log(err));
  }, []);

  // Reset to page 1 whenever filters change
  useEffect(() => { setPage(1); }, [debouncedSearch, selectedCategory, debouncedMinPrice, debouncedMaxPrice, selectedDuration, selectedStyle]);

  const handleResetAllFilters = useCallback(() => {
    setSearch("");
    setSelectedCategory("");
    setSelectedDuration("");
    setMinPrice("");
    setMaxPrice("");
    setSelectedStyle("");
    setPage(1);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    packageService
      .listPaginated(
        {
          search: debouncedSearch,
          destination: selectedCategory,
          minPrice: debouncedMinPrice,
          maxPrice: debouncedMaxPrice,
          duration: selectedDuration,
          style: selectedStyle,
        },
        page,
        PAGE_SIZE
      )
      .then(({ data, pagination: pg }) => {
        if (active) {
          setPackages(Array.isArray(data) ? data : []);
          setPagination(pg);
        }
      })
      .catch((err) => {
        console.log(err);
        if (active) setError("Unable to load packages right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [debouncedSearch, selectedCategory, debouncedMinPrice, debouncedMaxPrice, selectedDuration, selectedStyle, page]);

  const handlePage = useCallback((n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const effectivePrice = (pkg) => {
    const p = Number(pkg.price || 0);
    const d = Number(pkg.discount || 0);
    return d > 0 ? Math.round(p * (1 - d / 100)) : p;
  };

  const sortedPackages = [...packages].sort((a, b) => {
    if (sortBy === "price-asc") return effectivePrice(a) - effectivePrice(b);
    if (sortBy === "price-desc") return effectivePrice(b) - effectivePrice(a);
    if (sortBy === "duration-asc") return Number(a.days || 0) - Number(b.days || 0);
    if (sortBy === "duration-desc") return Number(b.days || 0) - Number(a.days || 0);
    return 0;
  });

  return (
    <>
      <SeoHead
        title="Tour Packages — Domestic & International Holidays"
        description="Browse all customized domestic and international tour packages from CITraveller. Filter by destination, duration, price, and travel style."
        path="/tours"
        image={`${SITE_URL}/og-hero.jpg`}
        imageAlt="CITraveller Domestic and International Tour Packages"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tours", path: "/tours" },
          ]),
        ]}
      />
      <Hero
        variant="tour"
        searchQuery={search}
        setSearchQuery={setSearch}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      <div className="tour-mobile-filter-bar">
        <Button size="sm" onClick={() => setShowMobileFilter(true)} style={{ minHeight: "44px" }}>
          <FaSlidersH /> Filters
        </Button>
      </div>

      {showMobileFilter && (
        <div className="mobile-filter-overlay">
          <div className="mobile-filter-backdrop" onClick={() => setShowMobileFilter(false)} />
          <div className="mobile-filter-drawer">
            <div className="mobile-filter-header">
              <strong>Filters</strong>
              <button type="button" onClick={() => setShowMobileFilter(false)} className="icon-close-btn" aria-label="Close filters" style={{ minWidth: "44px", minHeight: "44px" }}>
                <FaTimes size={20} />
              </button>
            </div>
            <Filter
              categories={categories}
              selectedDuration={selectedDuration} setSelectedDuration={setSelectedDuration}
              minPrice={minPrice} setMinPrice={setMinPrice}
              maxPrice={maxPrice} setMaxPrice={setMaxPrice}
              selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle}
              onResetAll={handleResetAllFilters}
            />
          </div>
        </div>
      )}

      <div className="tour-page-layout">
        <div className="tour-filter-sidebar" style={{ top: "96px" }}>
          <Filter
            categories={categories}
            selectedDuration={selectedDuration} setSelectedDuration={setSelectedDuration}
            minPrice={minPrice} setMinPrice={setMinPrice}
            maxPrice={maxPrice} setMaxPrice={setMaxPrice}
            selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle}
            onResetAll={handleResetAllFilters}
          />
        </div>

        <div className="tour-content-area">
          <div className="listing-header" style={{ flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h1 style={{ fontSize: "clamp(24px, 3vw, 32px)", margin: 0 }}>Tours &amp; Packages</h1>
              {pagination && (
                <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 500 }}>
                  {pagination.total} package{pagination.total !== 1 ? "s" : ""} found
                </span>
              )}
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 600, color: "#1e293b" }}>
              <span>Sort by:</span>
              <select
                aria-label="Sort tour packages"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  minHeight: "44px",
                  padding: "0 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#fff",
                  color: "#0f172a",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="duration-asc">Duration: Shortest First</option>
                <option value="duration-desc">Duration: Longest First</option>
              </select>
            </label>
          </div>

          <div className="packages-list-hz">
            {loading ? (
              <div className="empty-state">Loading packages...</div>
            ) : error ? (
              <div className="empty-state">{error}</div>
            ) : sortedPackages.length > 0 ? (
              sortedPackages.map((pkg, idx) => (
                <PackageHorizontalCard key={pkg.id} pkg={pkg} index={idx} onGetQuote={setInquiryPkg} />
              ))
            ) : (
              <div className="empty-state">No packages found matching your criteria.</div>
            )}
          </div>

          {!loading && !error && pagination && (
            <Pagination page={pagination.page} totalPages={pagination.totalPages} onPage={handlePage} />
          )}
        </div>
      </div>

      <QuoteModal open={Boolean(inquiryPkg)} packageSummary={getPackageQuoteSummary(inquiryPkg)} onClose={() => setInquiryPkg(null)}>
        {inquiryPkg && (
          <PackageQuoteForm packageName={inquiryPkg.title} packageId={inquiryPkg.id} destination={inquiryPkg.destination} onClose={() => setInquiryPkg(null)} />
        )}
      </QuoteModal>
    </>
  );
};

export default Tour;
