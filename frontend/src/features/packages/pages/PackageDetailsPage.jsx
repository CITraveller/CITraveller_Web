import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Hotel,
  Loader2,
  MapPin,
  Phone,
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
import { uploadUrl } from "../../../utils/imageUrl";
import { packageService } from "../../../services/packageService";
import { couponService } from "../../../services/couponService";
import SeoHead from "../../../seo/SeoHead";
import { breadcrumbSchema, packageProductSchema } from "../../../seo/schema";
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

function buildGalleryImages(pkg) {
  const rawImages = [
    ...safeArray(pkg.images),
    ...safeArray(pkg.gallery),
    ...safeArray(pkg.package_images),
    pkg.image,
  ].filter(Boolean);

  return [...new Set(rawImages)].slice(0, 4);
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
  const [quoteOpen, setQuoteOpen] = useState(false);

  const [couponAvailable, setCouponAvailable] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    setLoading(true);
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
    if (!pkg?.id) return;
    couponService
      .checkAvailability(pkg.id)
      .then((res) => setCouponAvailable(Boolean(res?.available)))
      .catch(() => setCouponAvailable(false));
  }, [pkg?.id]);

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
      <Section variant="white" className="pd-state-section">
        <div className="pd-state-card premium-card">
          <div className="pd-loading-spinner" />
          <p>Loading package...</p>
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

  const inclusions = safeArray(pkg.inclusions);
  const exclusions = safeArray(pkg.exclusions);
  const itinerary = safeItinerary(pkg.itinerary);
  const galleryImages = buildGalleryImages(pkg);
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
    title: pkg.title,
    price: formatPrice(finalPrice),
    originalPrice: quoteHasSavings ? formatPrice(quoteOriginalValue) : null,
    savingsLabel: quoteHasSavings ? `SAVE ${formatPrice(quoteOriginalValue - finalPrice)}` : null,
  };


  const whatsappMessage = encodeURIComponent(
    `Hi! I'm interested in the package: "${pkg.title}" (${pkg.days}D/${pkg.nights}N). Please share details.`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="pd-root">
      <SeoHead
        title={`${String(pkg.title || "").trim()} Tour Package`}
        description={pkg.description || `Book ${String(pkg.title || "").trim()} with CITraveller. Get custom itinerary, hotels, transfers and expert travel support.`}
        path={`/package/${pkg.slug || slug}`}
        image={galleryImages[0] ? uploadUrl(galleryImages[0]) : undefined}
        imageAlt={`${String(pkg.title || "").trim()} — CITraveller`}
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tours", path: "/tours" },
            { name: String(pkg.title || "").trim(), path: `/package/${pkg.slug || slug}` },
          ]),
          packageProductSchema(
            { ...pkg, images: galleryImages.map(uploadUrl) },
            `/package/${pkg.slug || slug}`
          ),
        ]}
      />
      <Section variant="white" className="pd-hero-section">
        <button className="pd-back-link" type="button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className={`pd-gallery pd-gallery-count-${Math.min(galleryImages.length, 4)}`}>
          {galleryImages.length ? (
            galleryImages.map((image, index) => (
              <div
                className={index === 0 ? "pd-gallery-main" : "pd-gallery-thumb"}
                key={`${image}-${index}`}
              >
                <img
                  src={uploadUrl(image)}
                  alt={`${pkg.title} - photo ${index + 1}`}
                  width={index === 0 ? "800" : "200"}
                  height={index === 0 ? "500" : "140"}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  decoding="async"
                />
               </div>
            ))
          ) : (
            <div className="pd-image-fallback pd-gallery-empty">
              <MapPin size={42} />
            </div>
          )}
        </div>

        <div className="pd-hero-summary">
          <div className="pd-hero-copy">
            <div className="pd-badge-row">
              {hasDiscount ? <span className="pd-badge pd-badge-discount">{pkg.discount}% off</span> : null}
              {packageTypes.map((packageType) => (
                <span className="pd-badge pd-badge-category" key={packageType}>
                  <Tag size={14} /> {packageType}
                </span>
              ))}
            </div>
            <h1>{pkg.title}</h1>
            <div className="pd-hero-meta">
              {pkg.destination ? (
                <span>
                  <MapPin size={16} /> {pkg.destination}
                </span>
              ) : null}
              {pkg.hotel_rating > 0 ? <StarRating value={pkg.hotel_rating} /> : null}
            </div>
          </div>

          <div className="pd-highlight-grid">
            <InfoItem
              icon={Calendar}
              label="Duration"
              value={`${pkg.days} Days / ${pkg.nights} Nights`}
            />
            <InfoItem
              icon={Users}
              label="Travellers"
              value={pkg.max_travelers ? `Up to ${pkg.max_travelers}` : ""}
            />
            <InfoItem
              icon={Hotel}
              label="Hotel Rating"
              value={pkg.hotel_rating > 0 ? `${parseFloat(pkg.hotel_rating).toFixed(1)} star` : ""}
            />
          </div>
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
                          >
                            <div className="pd-day-toggle-inner">
                              <span className="pd-day-number">Day {dayNumber}</span>
                              <span className="pd-day-heading">
                                <strong>{day.title || `Day ${dayNumber}`}</strong>
                                {day.location ? (
                                  <span className="pd-day-location">
                                    <MapPin size={12} /> {day.location}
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
                <Button onClick={() => setQuoteOpen(true)} fullWidth>
                  Get Quote
                </Button>
                <Button
                  as="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="secondary"
                  fullWidth
                >
                  <Phone size={16} /> WhatsApp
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
                      <button type="button" onClick={handleRemoveCoupon} className="pd-coupon-remove">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="pd-coupon-row">
                        <input
                          type="text"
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

      <QuoteModal
        open={quoteOpen}
        packageSummary={packageSummary}
        onClose={() => setQuoteOpen(false)}
      >
        <PackageQuoteForm
          packageName={pkg.title}
          packageId={pkg.id}
          destination={pkg.destination}
          onClose={() => setQuoteOpen(false)}
          couponCode={appliedCoupon?.code || ""}
        />
      </QuoteModal>
    </div>
  );
}
