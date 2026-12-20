import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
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
import { getPackageQuoteSummary } from "../../../utils/packagePricing";

const PAGE_SIZE = 12;

const formatCategoryTitle = (value) =>
  value.split(/[\s-]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const CategoryPackages = () => {
  const { type } = useParams();
  const [packages, setPackages]           = useState([]);
  const [pagination, setPagination]       = useState(null);
  const [page, setPage]                   = useState(1);
  const [inquiryPkg, setInquiryPkg]       = useState(null);
  const [search, setSearch]               = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPrice, setMinPrice]           = useState("");
  const [maxPrice, setMaxPrice]           = useState("");
  const [selectedDuration, setSelectedDuration] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");
  const [categories, setCategories]       = useState([]);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState("");

  const decodedType    = decodeURIComponent(type || "").replace(" tours", "").toLowerCase();
  const categoryTitle  = useMemo(() => formatCategoryTitle(decodedType), [decodedType]);
  const activeStyle    = selectedStyle || categoryTitle;
  const categoryOptions = useMemo(
    () => Array.from(new Set([categoryTitle, ...categories].filter(Boolean))),
    [categories, categoryTitle]
  );

  const debouncedSearch   = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  useEffect(() => { setSelectedStyle(categoryTitle); }, [categoryTitle]);

  useEffect(() => {
    categoryService.list()
      .then((data) => {
        const names = Array.isArray(data) ? data.map((cat) => cat.name).filter(Boolean) : [];
        setCategories(names);
      })
      .catch((err) => console.log(err));
  }, []);

  // Reset page on filter changes
  useEffect(() => { setPage(1); }, [debouncedSearch, selectedCategory, debouncedMinPrice, debouncedMaxPrice, selectedDuration, activeStyle]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    packageService
      .listPaginated(
        { search: debouncedSearch, destination: selectedCategory, minPrice: debouncedMinPrice, maxPrice: debouncedMaxPrice, duration: selectedDuration, style: activeStyle },
        page,
        PAGE_SIZE
      )
      .then(({ data, pagination: pg }) => {
        if (active) { setPackages(Array.isArray(data) ? data : []); setPagination(pg); }
      })
      .catch((err) => { console.log(err); if (active) setError("Unable to load packages right now."); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [debouncedSearch, selectedCategory, debouncedMinPrice, debouncedMaxPrice, selectedDuration, activeStyle, page]);

  const handlePage = useCallback((n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      <Hero variant="tour" searchQuery={search} setSearchQuery={setSearch} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />

      <div className="tour-mobile-filter-bar">
        <Button size="sm" onClick={() => setShowMobileFilter(true)}><FaSlidersH /> Filters</Button>
      </div>

      {showMobileFilter && (
        <div className="mobile-filter-overlay">
          <div className="mobile-filter-backdrop" onClick={() => setShowMobileFilter(false)} />
          <div className="mobile-filter-drawer">
            <div className="mobile-filter-header">
              <strong>Filters</strong>
              <button type="button" onClick={() => setShowMobileFilter(false)} className="icon-close-btn"><FaTimes size={20} /></button>
            </div>
            <Filter categories={categoryOptions} selectedDuration={selectedDuration} setSelectedDuration={setSelectedDuration} minPrice={minPrice} setMinPrice={setMinPrice} maxPrice={maxPrice} setMaxPrice={setMaxPrice} selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle} resetStyleValue={categoryTitle} />
          </div>
        </div>
      )}

      <div className="tour-page-layout">
        <div className="tour-filter-sidebar">
          <Filter categories={categoryOptions} selectedDuration={selectedDuration} setSelectedDuration={setSelectedDuration} minPrice={minPrice} setMinPrice={setMinPrice} maxPrice={maxPrice} setMaxPrice={setMaxPrice} selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle} resetStyleValue={categoryTitle} />
        </div>

        <div className="tour-content-area">
          <div className="listing-header">
            <h2>{activeStyle} Packages</h2>
            {pagination && (
              <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 500 }}>
                {pagination.total} package{pagination.total !== 1 ? "s" : ""} found
              </span>
            )}
          </div>

          <div className="packages-list-hz">
            {loading ? (
              <div className="empty-state">Loading packages...</div>
            ) : error ? (
              <div className="empty-state">{error}</div>
            ) : packages.length > 0 ? (
              packages.map((pkg, idx) => (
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
        {inquiryPkg && <PackageQuoteForm packageName={inquiryPkg.title} packageId={inquiryPkg.id} destination={inquiryPkg.destination} onClose={() => setInquiryPkg(null)} />}
      </QuoteModal>
    </>
  );
};

export default CategoryPackages;
