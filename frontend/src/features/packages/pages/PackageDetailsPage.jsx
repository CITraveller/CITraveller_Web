import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Hotel,
  Images,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Tag,
  Utensils,
  Users,
  X,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "../../../app/config";
import Button from "../../../components/ui/Button";
import Heading from "../../../components/ui/Heading";
import PackageQuoteForm from "../../../components/PackageQuoteForm";
import QuoteModal from "../../../components/QuoteModal";
import Section from "../../../components/ui/Section";
import PackagePdfDownloadModal from "../../../components/packages/PackagePdfDownloadModal";
import PackageReviewsSection from "../../../components/packages/PackageReviewsSection";
import { uploadUrl } from "../../../utils/imageUrl";
import { packageService } from "../../../services/packageService";
import { couponService } from "../../../services/couponService";
import { reviewService } from "../../../services/reviewService";
import { getHotelCategoryLabel, normalizeDisplayCopy } from "../../../constants/brand";
import { trackContact, trackViewContent } from "../../../utils/tracking";
import SeoHead from "../../../seo/SeoHead";
import { breadcrumbSchema, faqSchema, packageProductSchema } from "../../../seo/schema";
import "./PackageDetailsPage.css";

function safeArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return typeof value === "string" ? [value] : [];
  }
}

function safeItinerary(value) {
  if (!value) return [];

  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeFaqs(value) {
  const list = safeItinerary(value);
  return list.filter((item) => item && item.question && item.answer);
}

function buildGalleryImages(pkg) {
  const rawImages = [
    ...safeArray(pkg.images),
    ...safeArray(pkg.gallery),
    ...safeArray(pkg.package_images),
    pkg.image,
  ].filter(Boolean);

  return [...new Set(rawImages)].slice(0, 8);
}

function splitPackageTypes(value) {
  return safeArray(value)
    .flatMap((item) => String(item).split(","))
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatPrice(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}

function shouldShowDayDescription(dayDescription, packageDescription) {
  if (!dayDescription) return false;
  const cleanDay = String(dayDescription).trim();
  const cleanPackage = String(packageDescription || "").trim();
  return cleanDay && cleanDay !== cleanPackage;
}

function StarRating({ value }) {
  const rating = parseFloat(value) || 0;

  return (
    <span className="pd-stars" aria-label={`${rating.toFixed(1)} star rating`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          fill={star <= Math.round(rating) ? "currentColor" : "none"}
        />
      ))}
      <span>{rating.toFixed(1)}</span>
    </span>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  if (!value) return null;

  return (
    <div className="pd-info-item">
      <Icon size={18} />
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function PackageDetailsPage() {
  const { slug } = useParams();
  const id = slug;
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDay, setOpenDay] = useState(0);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [relatedTrips, setRelatedTrips] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [couponAvailable, setCouponAvailable] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    setLoading(true);
    setActivePhotoIndex(0);
    setLightboxOpen(false);
    packageService
      .getById(id)
      .then(setPkg)
      .catch((err) => setError(err.message || "Failed to load package"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setCouponAvailable(false);
    setCouponCode("");
    setCouponError("");
    setAppliedCoupon(null);
    setRelatedTrips([]);
    setReviews([]);
    if (!pkg?.id) return;

    const basePrice = Number(pkg.price || 0);
    const discountPct = Number(pkg.discount || 0);
    const sellingPrice = discountPct > 0 ? Math.round(basePrice * (1 - discountPct / 100)) : basePrice;
    trackViewContent({
      id: pkg.slug || pkg.id,
      name: pkg.title,
      value: sellingPrice,
      category: pkg.destination || "Tour Package",
    });

    couponService
      .checkAvailability(pkg.id)
      .then((res) => setCouponAvailable(Boolean(res?.available)))
      .catch(() => setCouponAvailable(false));

    reviewService
      .listByPackage(pkg.id)
      .then((res) => {
        const list = Array.isArray(res) ? res : Array.isArray(res?.reviews) ? res.reviews : [];
        setReviews(list);
      })
      .catch(() => setReviews([]));

    if (pkg.destination || pkg.destination_name) {
      packageService
        .listPaginated({ destination: pkg.destination_name || pkg.destination }, 1, 6)
        .then(({ data }) => {
          const others = (Array.isArray(data) ? data : [])
            .filter((item) => item.id !== pkg.id)
            .slice(0, 3);
          setRelatedTrips(others);
        })
        .catch(() => setRelatedTrips([]));
    }
  }, [pkg?.id, pkg?.destination, pkg?.destination_name]);

  useEffect(() => {
    if (!lightboxOpen || !pkg) return undefined;
    const total = buildGalleryImages(pkg).length;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowRight" && total > 1) setActivePhotoIndex((i) => (i + 1) % total);
      else if (e.key === "ArrowLeft" && total > 1) setActivePhotoIndex((i) => (i - 1 + total) % total);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, pkg]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !pkg?.id) return;
    setCouponApplying(true);
    setCouponError("");
    try {
      const result = await couponService.apply(couponCode.trim(), pkg.id);
      setAppliedCoupon(result);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err?.response?.data?.error || "Could not apply this coupon.");
    } finally {
      setCouponApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  if (loading) {
    return (
      <Section variant="white" className="pd-hero-section">
        <div className="pd-skeleton-wrap" aria-busy="true" aria-label="Loading tour package">
          <div className="pd-skeleton-back" />
          <div className="pd-skeleton-gallery" />
          <div className="pd-skeleton-grid">
            <div className="pd-skeleton-main">
              <div className="pd-skeleton-line pd-skeleton-line--title" />
              <div className="pd-skeleton-line pd-skeleton-line--sub" />
              <div className="pd-skeleton-card" />
              <div className="pd-skeleton-card" />
            </div>
            <div className="pd-skeleton-sidebar" />
          </div>
        </div>
      </Section>
    );
  }

  if (error || !pkg) {
    return (
      <Section variant="white" className="pd-state-section">
        <div className="pd-state-card premium-card">
          <h2>Package not found</h2>
          <p>{error}</p>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Go Back
          </Button>
        </div>
      </Section>
    );
  }

  const inclusions = safeArray(pkg.inclusions).map(normalizeDisplayCopy);
  const exclusions = safeArray(pkg.exclusions).map(normalizeDisplayCopy);
  const itinerary = safeItinerary(pkg.itinerary);
  const faqs = safeFaqs(pkg.faqs);
  const galleryImages = buildGalleryImages(pkg);
  const displayTitle = normalizeDisplayCopy(pkg.title || "");
  const hotelCategoryLabel = getHotelCategoryLabel(pkg, itinerary);
  const packageTypes = splitPackageTypes(pkg.package_type);
  const hasDiscount = Number(pkg.discount) > 0;
  const preCouponPrice = hasDiscount
    ? Math.round(Number(pkg.price || 0) * (1 - Number(pkg.discount) / 100))
    : Number(pkg.price || 0);
  const finalPrice = appliedCoupon ? appliedCoupon.final_price : preCouponPrice;

  const quoteOriginalValue = hasDiscount ? Number(pkg.price || 0) : preCouponPrice;
  const quoteHasSavings = (hasDiscount || Boolean(appliedCoupon)) && quoteOriginalValue > finalPrice;
  const packageSummary = {
    image: galleryImages[0] ? uploadUrl(galleryImages[0]) : "",
    title: displayTitle,
    price: formatPrice(finalPrice),
    originalPrice: quoteHasSavings ? formatPrice(quoteOriginalValue) : null,
    savingsLabel: quoteHasSavings ? `SAVE ${formatPrice(quoteOriginalValue - finalPrice)}` : null,
  };

  const faqJsonLd = faqs.length
    ? faqSchema(faqs.map((item) => [item.question, item.answer]))
    : null;

  const pageUrl = typeof window !== "undefined" ? window.location.href : `https://www.citraveller.com/package/${pkg.slug || slug}`;
  const whatsappMessage = encodeURIComponent(
    `Hi! I'm interested in the package: "${displayTitle}" (${pkg.days}D/${pkg.nights}N). Page: ${pageUrl}`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;
  const activeHeroImage = galleryImages[activePhotoIndex] || galleryImages[0];
  const routeStops = Array.from(
    new Set(
      itinerary
        .map((day) => normalizeDisplayCopy(day.location || "").trim())
        .filter(Boolean)
    )
  );
  const routeLabel = routeStops.length > 0
    ? routeStops.join(" → ")
    : normalizeDisplayCopy(pkg.destination || "");

  const staysList = itinerary
    .map((day, idx) => ({
      day: day.day || idx + 1,
      location: normalizeDisplayCopy(day.location || ""),
      hotelName: normalizeDisplayCopy(day.hotelName || day.hotel || ""),
      hotelCategory: day.hotelCategory || "",
      mealPlan: day.mealPlan && day.mealPlan !== "No Meals" ? day.mealPlan : "",
    }))
    .filter((s) => Boolean(s.hotelName));

  return (
    <div className="pd-root">
      <SeoHead
        title={`${displayTitle} Tour Package`}
        description={pkg.description || `Book ${displayTitle} with CITraveller. Get custom itinerary, hotels, transfers and expert travel support.`}
        path={`/package/${pkg.slug || slug}`}
        image={galleryImages[0] ? uploadUrl(galleryImages[0]) : undefined}
        imageAlt={`${displayTitle} — CITraveller`}
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tours", path: "/tours" },
            { name: displayTitle, path: `/package/${pkg.slug || slug}` },
          ]),
          packageProductSchema(
            { ...pkg, title: displayTitle, images: galleryImages.map(uploadUrl) },
            `/package/${pkg.slug || slug}`
          ),
          faqJsonLd,
        ]}
      />

      <Section variant="white" className="pd-hero-section">
        <div className="pd-top-bar">
          <button className="pd-back-link" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
          <div className="pd-badge-row">
            {hasDiscount ? <span className="pd-badge pd-badge-discount">{pkg.discount}% off</span> : null}
            {packageTypes.map((packageType) => (
              <span className="pd-badge" key={packageType}>
                <Tag size={12} aria-hidden="true" /> {packageType}
              </span>
            ))}
          </div>
        </div>

        {/* Bento Mosaic Photo Gallery (1 large left + 2x2 right for 5+ photos, adapts cleanly for 1-4 photos) */}
        {galleryImages.length > 0 ? (() => {
          const visibleCount = Math.min(galleryImages.length, 5);
          const visibleImages = galleryImages.slice(0, visibleCount);
          const tileLabels =
            visibleCount >= 5
              ? [null, "Destinations", "Stays", "Activity & Sightseeing", null]
              : visibleCount === 4
                ? [null, "Destinations", "Stays", null]
                : visibleCount === 3
                  ? [null, "Destinations", null]
                  : [null, null];

          const openLightboxAt = (idx) => {
            setActivePhotoIndex(idx);
            setLightboxOpen(true);
          };

          return (
            <div
              className={`pd-mosaic pd-mosaic--count-${visibleCount}`}
              role="region"
              aria-label={`${displayTitle} photo gallery`}
            >
              {visibleImages.map((image, idx) => {
                const isMain = idx === 0;
                const isLast = idx === visibleImages.length - 1;
                const label = tileLabels[idx];

                return (
                  <div
                    key={`mosaic-${image}-${idx}`}
                    className={`pd-mosaic-tile${isMain ? " pd-mosaic-tile--main" : ""}`}
                    onClick={() => openLightboxAt(idx)}
                    role="button"
                    tabIndex={0}
                    aria-label={label ? `View ${label} photos` : `View photo ${idx + 1} of ${displayTitle}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openLightboxAt(idx);
                      }
                    }}
                  >
                    <img
                      src={uploadUrl(image)}
                      alt={label ? `${displayTitle} — ${label}` : `${displayTitle} — photo ${idx + 1}`}
                      width={isMain ? "960" : "480"}
                      height={isMain ? "640" : "320"}
                      loading={isMain ? "eager" : "lazy"}
                      fetchPriority={isMain ? "high" : undefined}
                      decoding={isMain ? "sync" : "async"}
                    />
                    {label ? (
                      <>
                        <div className="pd-mosaic-grad" aria-hidden="true" />
                        <span className="pd-mosaic-label">{label}</span>
                      </>
                    ) : null}
                  </div>
                );
              })}

              <button
                type="button"
                className="pd-mosaic-view-all"
                onClick={() => openLightboxAt(0)}
              >
                <Images size={16} aria-hidden="true" />
                <span>View All Images</span>
              </button>
            </div>
          );
        })() : null}

        {/* Clean Title, Route & Above-the-Fold Price/CTA Bar */}
        <div className="pd-title-bar">
          <div className="pd-title-bar-left">
            <h1>{displayTitle}</h1>
            <div className="pd-title-pills">
              <span className="pd-title-pill">
                <Calendar size={15} aria-hidden="true" /> {pkg.days} Days / {pkg.nights} Nights
              </span>
              {routeLabel ? (
                <span className="pd-title-pill">
                  <MapPin size={15} aria-hidden="true" /> {routeLabel}
                </span>
              ) : null}
              {Number(pkg.review_count) > 0 && Number(pkg.calculated_rating) > 0 ? (
                <span className="pd-title-pill">
                  <StarRating value={pkg.calculated_rating} />
                </span>
              ) : null}
            </div>
          </div>

          <div className="pd-title-bar-cta">
            <div className="pd-title-price">
              <span className="pd-title-price-label">Starting from</span>
              <div className="pd-title-price-val">
                {quoteHasSavings ? <del>{formatPrice(quoteOriginalValue)}</del> : null}
                <strong>{formatPrice(finalPrice)}</strong>
                <span>/ person</span>
              </div>
            </div>
            <Button onClick={() => setQuoteOpen(true)} className="pd-title-plan-btn">
              Plan My Trip
            </Button>
          </div>
        </div>

        <div className="pd-highlight-grid pd-quick-facts-row">
          <InfoItem
            icon={Calendar}
            label="Duration"
            value={`${pkg.days} Days / ${pkg.nights} Nights`}
          />
          <InfoItem
            icon={Users}
            label="Group Size"
            value={pkg.max_travelers ? `Up to ${pkg.max_travelers}` : "Flexible"}
          />
          <InfoItem
            icon={Hotel}
            label="Stay Category"
            value={hotelCategoryLabel}
          />
          {pkg.destination ? (
            <InfoItem
              icon={MapPin}
              label="Destination"
              value={normalizeDisplayCopy(pkg.destination)}
            />
          ) : null}
        </div>
      </Section>

      <Section variant="white" className="pd-overview-section">
        <div className="pd-content-grid">
          <article className="pd-main-stack">
            {pkg.description ? (
              <section className="pd-panel premium-card">
                <Heading
                  title="Package Overview"
                  subtitle="A clear look at the trip experience before you request a quote."
                />
                <p className="pd-description">{pkg.description}</p>
              </section>
            ) : null}

            {itinerary.length > 0 ? (
              <section className="pd-panel premium-card">
                <Heading
                  title="Day-by-Day Itinerary"
                  subtitle="Review the planned route, stays, and daily travel flow."
                />

                <div className="pd-itinerary-list">
                  {itinerary.map((day, index) => {
                    const isOpen = openDay === index;
                    const dayNumber = day.day || index + 1;
                    const hotelName = day.hotelName || day.hotel;
                    const isLast = index === itinerary.length - 1;

                    return (
                      <div className={`pd-day-wrapper${isLast ? " pd-day-wrapper--last" : ""}`} key={`${dayNumber}-${index}`}>
                        {/* Timeline spine */}
                        <div className="pd-timeline-col">
                          <div className="pd-timeline-dot" />
                          {!isLast && <div className="pd-timeline-line" />}
                        </div>

                        <article className="pd-day-card">
                          <button
                            className={`pd-day-toggle${isOpen ? " is-open" : ""}`}
                            type="button"
                            onClick={() => setOpenDay(isOpen ? -1 : index)}
                            aria-expanded={isOpen}
                          >
                            <div className="pd-day-toggle-inner">
                              <span className="pd-day-number">Day {dayNumber}</span>
                              <span className="pd-day-heading">
                                <strong>{normalizeDisplayCopy(day.title || `Day ${dayNumber}`)}</strong>
                                {day.location ? (
                                  <span className="pd-day-location">
                                    <MapPin size={12} /> {normalizeDisplayCopy(day.location)}
                                  </span>
                                ) : null}
                              </span>
                            </div>
                            <span className="pd-day-chevron">
                              {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </span>
                          </button>

                          {isOpen ? (
                            <div className="pd-day-body">
                              {shouldShowDayDescription(day.description, pkg.description) ? (
                                <p className="pd-day-desc">{day.description}</p>
                              ) : null}

                              {(hotelName || day.hotelCategory || (day.mealPlan && day.mealPlan !== "No Meals")) ? (
                                <div className="pd-day-meta-grid">
                                  {hotelName ? (
                                    <div className="pd-hotel-card">
                                      <div className="pd-hotel-icon-wrap">
                                        <Hotel size={16} />
                                      </div>
                                      <div className="pd-hotel-info">
                                        <span className="pd-hotel-label">Stay</span>
                                        <span className="pd-hotel-name">{hotelName}</span>
                                        {day.hotelCategory ? (
                                          <span className="pd-hotel-category">
                                            {[...Array(Math.min(parseInt(day.hotelCategory) || 0, 5))].map((_, i) => (
                                              <Star key={i} size={10} fill="currentColor" />
                                            ))}
                                            {isNaN(parseInt(day.hotelCategory)) ? day.hotelCategory : ``}
                                          </span>
                                        ) : null}
                                      </div>
                                    </div>
                                  ) : null}

                                  {day.mealPlan && day.mealPlan !== "No Meals" ? (
                                    <div className="pd-meal-card">
                                      <div className="pd-hotel-icon-wrap">
                                        <Utensils size={16} />
                                      </div>
                                      <div className="pd-hotel-info">
                                        <span className="pd-hotel-label">Meals</span>
                                        <span className="pd-hotel-name">{day.mealPlan}</span>
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </article>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {staysList.length > 0 ? (
              <section className="pd-panel premium-card" aria-labelledby="pd-stays-heading">
                <Heading
                  title="Stays &amp; Accommodations"
                  subtitle="Curated stays included in your itinerary."
                />
                <div className="pd-stays-grid">
                  {staysList.map((stay, idx) => (
                    <div className="pd-stay-item" key={`${stay.hotelName}-${idx}`}>
                      <span className="pd-stay-day">Day {stay.day}{stay.location ? ` · ${stay.location}` : ""}</span>
                      <strong>{stay.hotelName}</strong>
                      {(stay.hotelCategory || stay.mealPlan) ? (
                        <span className="pd-stay-meta">
                          {[stay.hotelCategory, stay.mealPlan].filter(Boolean).join(" • ")}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {(inclusions.length > 0 || exclusions.length > 0) ? (
              <section className="pd-panel pd-inside-panel premium-card">
                <div className="pd-inside-heading">
                  <h2>What's Inside the Package?</h2>
                </div>

                <div className="pd-list-grid">
                  <div>
                    <h3>Inclusions</h3>
                    <ul className="pd-check-list pd-check-list--included">
                      {inclusions.map((item, index) => (
                        <li key={`${item}-${index}`}>
                          <Check size={16} /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3>Exclusions</h3>
                    <ul className="pd-check-list pd-check-list--excluded">
                      {exclusions.map((item, index) => (
                        <li key={`${item}-${index}`}>
                          <X size={16} /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Cancellation & Refund Policy Box */}
            <section className="pd-panel premium-card pd-policy-box" aria-labelledby="pd-policy-heading">
              <div className="pd-policy-head">
                <ShieldCheck size={20} color="#d97706" aria-hidden="true" />
                <h2 id="pd-policy-heading">Cancellation &amp; Refund Policy</h2>
              </div>
              <p className="pd-policy-text">
                {pkg.cancellation_policy ||
                  pkg.refund_policy ||
                  "Flexible customization and transparent booking terms. Exact cancellation slabs depend on airline, hotel, and seasonal rules and are shared in writing with your final quote before you pay."}
              </p>
              <Link to="/terms-and-conditions" className="pd-policy-link">
                Read full Cancellation &amp; Refund Terms →
              </Link>
            </section>

            {/* Data-driven FAQ Accordion (hides gracefully if empty) */}
            {faqs.length > 0 ? (
              <section className="pd-panel premium-card" aria-labelledby="pd-faq-heading">
                <h2 id="pd-faq-heading" style={{ marginTop: 0 }}>Frequently Asked Questions</h2>
                <div className="pd-faq-list">
                  {faqs.map((faq, idx) => (
                    <details className="pd-faq-item" key={`${faq.question}-${idx}`}>
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Real-data-only Reviews Section (hides gracefully when 0 verified reviews exist) */}
            <PackageReviewsSection reviews={reviews} />

            {/* Related Trips Section (hides gracefully if empty) */}
            {relatedTrips.length > 0 ? (
              <section className="pd-panel premium-card" aria-labelledby="pd-related-heading">
                <h2 id="pd-related-heading" style={{ marginTop: 0 }}>Related Trips</h2>
                <div className="pd-related-grid">
                  {relatedTrips.map((rel) => {
                    const relImg = uploadUrl(rel.image);
                    const relMrp = Number(rel.price || 0);
                    const relFinal = Number(rel.discount) > 0
                      ? Math.round(relMrp * (1 - Number(rel.discount) / 100))
                      : relMrp;
                    return (
                      <Link key={rel.id} to={`/package/${rel.slug || rel.id}`} className="pd-related-card">
                        {relImg ? (
                          <img src={relImg} alt={normalizeDisplayCopy(rel.title)} width="320" height="150" loading="lazy" decoding="async" />
                        ) : null}
                        <div className="pd-related-card-body">
                          <strong>{normalizeDisplayCopy(rel.title)}</strong>
                          <span className="pd-related-card-meta">
                            {rel.days}D / {rel.nights}N · {normalizeDisplayCopy(rel.destination_name || rel.destination || "")}
                          </span>
                          {relFinal > 0 ? (
                            <span className="pd-related-card-price">{formatPrice(relFinal)} / person</span>
                          ) : null}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </article>

          <aside className="pd-side-stack">
            <section className="pd-quote-panel premium-card">
              {hasDiscount && !appliedCoupon ? <span className="pd-badge pd-badge-discount">{pkg.discount}% off</span> : null}
              {appliedCoupon ? (
                <span className="pd-badge pd-badge-discount">Coupon applied</span>
              ) : null}
              {hasDiscount || appliedCoupon ? <del>{formatPrice(hasDiscount ? pkg.price : preCouponPrice)}</del> : null}
              <strong>{formatPrice(finalPrice)}</strong>
              <span>per person</span>

              <div className="pd-quote-actions">
                <Button onClick={() => setQuoteOpen(true)} fullWidth style={{ minHeight: "48px" }}>
                  Get Quote
                </Button>
                <Button
                  as="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="secondary"
                  fullWidth
                  onClick={() => trackContact({ channel: "pdp_sidebar_whatsapp", contentName: displayTitle })}
                  style={{ minHeight: "48px" }}
                >
                  <Phone size={16} /> WhatsApp
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={() => setPdfOpen(true)}
                  style={{ minHeight: "48px" }}
                >
                  <Download size={16} /> Download Itinerary (PDF)
                </Button>
              </div>

              {couponAvailable ? (
                <div className="pd-coupon-box">
                  {appliedCoupon ? (
                    <div className="pd-coupon-applied">
                      <span>
                        <Tag size={14} /> Code <strong>{appliedCoupon.code}</strong> applied — you saved{" "}
                        {formatPrice(appliedCoupon.discount_amount)}
                      </span>
                      <button type="button" onClick={handleRemoveCoupon} className="pd-coupon-remove" aria-label="Remove coupon">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="pd-coupon-row">
                        <input
                          type="text"
                          aria-label="Coupon code"
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase());
                            setCouponError("");
                          }}
                          placeholder="Have a coupon code?"
                          className="pd-coupon-input"
                          maxLength={40}
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={couponApplying || !couponCode.trim()}
                          className="pd-coupon-apply"
                        >
                          {couponApplying ? <Loader2 size={14} className="pd-coupon-spin" /> : "Apply"}
                        </button>
                      </div>
                      {couponError ? <p className="pd-coupon-error">{couponError}</p> : null}
                    </>
                  )}
                </div>
              ) : null}

              <div className="pd-side-divider" />
              <p className="pd-quote-note">Share your dates and traveller count for the best available price.</p>
            </section>
          </aside>
        </div>
      </Section>

      {/* Sticky Mobile Bottom Bar (>=48px tap targets, safe-area aware) */}
      <div className="pd-sticky-mobile-bar" role="complementary" aria-label="Quick package actions">
        <div className="pd-sticky-price">
          <strong>{formatPrice(finalPrice)}</strong>
          <span>per person</span>
        </div>
        <div className="pd-sticky-actions">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pd-sticky-wa"
            aria-label={`WhatsApp about ${displayTitle}`}
            onClick={() => trackContact({ channel: "pdp_mobile_bar_whatsapp", contentName: displayTitle })}
          >
            <Phone size={18} aria-hidden="true" />
          </a>
          <Button className="pd-sticky-quote-btn" onClick={() => setQuoteOpen(true)}>
            Get Quote
          </Button>
        </div>
      </div>

      <QuoteModal
        open={quoteOpen}
        packageSummary={packageSummary}
        onClose={() => setQuoteOpen(false)}
      >
        <PackageQuoteForm
          packageName={displayTitle}
          packageId={pkg.id}
          destination={pkg.destination}
          onClose={() => setQuoteOpen(false)}
          couponCode={appliedCoupon?.code || ""}
        />
      </QuoteModal>

      <PackagePdfDownloadModal
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        pkg={{ ...pkg, title: displayTitle }}
        itinerary={itinerary}
        inclusions={inclusions}
        exclusions={exclusions}
        finalPrice={finalPrice}
      />

      {lightboxOpen && galleryImages.length > 0 ? (
        <div
          className="pd-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${displayTitle} image gallery`}
          onClick={() => setLightboxOpen(false)}
        >
          <div className="pd-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="pd-lightbox-header">
              <span className="pd-lightbox-counter">
                {activePhotoIndex + 1} / {galleryImages.length}
              </span>
              <button
                type="button"
                className="pd-lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image gallery"
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>

            <div className="pd-lightbox-stage">
              {galleryImages.length > 1 ? (
                <button
                  type="button"
                  className="pd-lightbox-nav pd-lightbox-nav--prev"
                  onClick={() =>
                    setActivePhotoIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length)
                  }
                  aria-label="Previous image"
                >
                  <ChevronLeft size={26} aria-hidden="true" />
                </button>
              ) : null}

              <img
                className="pd-lightbox-img"
                src={uploadUrl(galleryImages[activePhotoIndex] || galleryImages[0])}
                alt={`${displayTitle} — photo ${activePhotoIndex + 1}`}
              />

              {galleryImages.length > 1 ? (
                <button
                  type="button"
                  className="pd-lightbox-nav pd-lightbox-nav--next"
                  onClick={() => setActivePhotoIndex((i) => (i + 1) % galleryImages.length)}
                  aria-label="Next image"
                >
                  <ChevronRight size={26} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {galleryImages.length > 1 ? (
              <div className="pd-lightbox-thumbs">
                {galleryImages.map((img, idx) => (
                  <button
                    key={`lb-${img}-${idx}`}
                    type="button"
                    className={`pd-lightbox-thumb${idx === activePhotoIndex ? " is-active" : ""}`}
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img src={uploadUrl(img)} alt="" width="88" height="60" loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
