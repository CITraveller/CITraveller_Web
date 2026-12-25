import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./DestinationDetails.css";
import "../promos/BaliPromoPage.css";
import PackageQuoteForm from "../../components/PackageQuoteForm";
import QuoteModal from "../../components/QuoteModal";
import Button from "../../components/ui/Button";
import { destinationService } from "../../services/destinationService";
import { packageService } from "../../services/packageService";
import { WHATSAPP_NUMBER } from "../../app/config";
import { uploadUrl } from "../../utils/imageUrl";
import { normalizeDisplayCopy } from "../../constants/brand";
import { fallbackStaySummary, packageStaySummary } from "../../utils/staySummary";
import { getDestinationSeoProfile } from "../../data/destinationSeoProfiles";
import { trackContact } from "../../utils/tracking";
import SeoHead from "../../seo/SeoHead";
import { SITE_URL } from "../../seo/destinationClusters";
import {
  breadcrumbSchema,
  destinationTourPackageSchema,
  faqSchema,
  organizationSchema,
} from "../../seo/schema";

const HONEST_TRUST_STRIP = [
  "Verified Hotels",
  "100% Customised Itineraries",
  "Private AC Transfers",
  "Transparent Pricing",
  "24x7 Trip Support",
];

function resolveImage(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/uploads/")) return uploadUrl(src.replace(/^\/uploads\//, ""));
  return uploadUrl(src);
}

function sanitizeHtml(html = "") {
  return String(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

function parseInclusions(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean).map((v) => normalizeDisplayCopy(String(v)));
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter(Boolean).map((v) => normalizeDisplayCopy(String(v)));
  } catch {
    // Plain text fallback
  }
  return String(value)
    .split(/\n|•|,/)
    .map((item) => normalizeDisplayCopy(item.trim()))
    .filter(Boolean);
}

function getPackageSellingPrice(pkg) {
  const mrp = Number(pkg?.price || 0);
  const discount = Number(pkg?.discount || 0);
  if (mrp <= 0) return 0;
  return discount > 0 ? Math.round(mrp * (1 - discount / 100)) : Math.round(mrp);
}

function formatInr(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function DestinationPackageCard({ pkg, destinationName, onEnquire }) {
  const mrp = Math.round(Number(pkg.price || 0));
  const selling = getPackageSellingPrice(pkg);
  const hasDiscount = Number(pkg.discount) > 0 && mrp > selling && selling > 0;
  const imgSrc = resolveImage(pkg.image || pkg.images?.[0]);
  const title = normalizeDisplayCopy(pkg.title || `${destinationName} Tour Package`);
  const nights = Number(pkg.nights) || 0;
  const days = Number(pkg.days) || (nights ? nights + 1 : 0);
  const staySummary = packageStaySummary(pkg) || fallbackStaySummary(pkg) || destinationName;
  const inclusions = parseInclusions(pkg.inclusions).slice(0, 3);
  const pkgHref = `/package/${pkg.slug || pkg.id}`;

  return (
    <article className="dest-pkg-card">
      <Link to={pkgHref} className="dest-pkg-card-media" aria-label={`View ${title}`}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={`${title} – ${destinationName} tour package`}
            width="420"
            height="260"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="dest-pkg-card-placeholder" aria-hidden="true" />
        )}
        {(days > 0 || nights > 0) && (
          <span className="dest-pkg-duration-badge">
            {nights}N / {days}D
          </span>
        )}
        {hasDiscount && <span className="dest-pkg-discount-badge">{pkg.discount}% OFF</span>}
      </Link>

      <div className="dest-pkg-card-body">
        <div className="dest-pkg-card-tags">
          {pkg.package_type ? (
            <span className="dest-pkg-type-tag">{pkg.package_type}</span>
          ) : null}
          <span className="dest-pkg-dest-tag">
            <MapPin size={12} aria-hidden="true" /> {destinationName}
          </span>
        </div>

        <h3 className="dest-pkg-card-title">
          <Link to={pkgHref}>{title}</Link>
        </h3>

        {staySummary ? (
          <p className="dest-pkg-card-route">
            <Calendar size={13} aria-hidden="true" /> {staySummary}
          </p>
        ) : null}

        {inclusions.length > 0 ? (
          <ul className="dest-pkg-inclusions" aria-label="Main package inclusions">
            {inclusions.map((inc, idx) => (
              <li key={`${pkg.id}-inc-${idx}`}>
                <Check size={13} aria-hidden="true" /> <span>{inc}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="dest-pkg-card-footer">
          <div className="dest-pkg-price-block">
            {selling > 0 ? (
              <>
                <span className="dest-pkg-price-label">Starting from</span>
                <div className="dest-pkg-price-line">
                  <strong>{formatInr(selling)}</strong>
                  {hasDiscount ? <del>{formatInr(mrp)}</del> : null}
                  <span>/ person</span>
                </div>
              </>
            ) : (
              <span className="dest-pkg-price-label">Custom pricing on request</span>
            )}
          </div>

          <div className="dest-pkg-card-actions">
            <Link to={pkgHref} className="dest-pkg-view-btn">
              View Details
            </Link>
            <Button
              size="sm"
              className="dest-pkg-enquire-btn"
              onClick={() => onEnquire(pkg)}
            >
              Enquire Now
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function DestinationFaq({ destinationName, faqs }) {
  const activeFaqs = (Array.isArray(faqs) ? faqs : []).filter(
    (faq) => faq && faq.is_active !== false && faq.question && faq.answer
  );
  if (activeFaqs.length === 0) return null;

  return (
    <section className="dest-landing-section dest-faq-section" aria-labelledby="destination-faq-title">
      <div className="container dest-narrow">
        <h2 id="destination-faq-title">
          Frequently Asked Questions About {destinationName} Tour Packages
        </h2>
        <div className="dest-faq-list">
          {activeFaqs.map((faq, index) => (
            <details key={`${faq.question}-${index}`} open={index === 0}>
              <summary>{faq.question}</summary>
              <div>{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function DestinationSeoContent({ title, html }) {
  const [expanded, setExpanded] = useState(false);
  if (!html) return null;

  return (
    <section className="dest-landing-section dest-seo-content" aria-labelledby="destination-seo-content-title">
      <div className="container dest-narrow">
        <h2 id="destination-seo-content-title">{title}</h2>
        <div
          className={`dest-rich-content${expanded ? " is-expanded" : ""}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <button
          type="button"
          className="dest-read-more"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
        >
          {expanded ? "View Less" : "+ View More"}
        </button>
      </div>
    </section>
  );
}

function DestinationGallery({ enabled, gallery }) {
  const galleryRef = useRef(null);
  const images = (Array.isArray(gallery) ? gallery : []).filter(
    (image) => image.is_active !== false && image.image_path
  );
  if (!enabled || images.length === 0) return null;

  const scrollGallery = (direction) => {
    if (!galleryRef.current) return;
    const card = galleryRef.current.querySelector(".dest-gallery-slide");
    const amount = card ? card.offsetWidth + 12 : 340;
    galleryRef.current.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="dest-landing-section dest-gallery-section" aria-labelledby="destination-gallery-title">
      <div className="container">
        <h2 id="destination-gallery-title">Travellers Gallery</h2>
        <div className="dest-gallery-carousel">
          {images.length > 1 && (
            <button
              type="button"
              className="dest-gallery-nav dest-gallery-nav--prev"
              onClick={() => scrollGallery(-1)}
              aria-label="Previous gallery images"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          <div className="dest-gallery-track" ref={galleryRef}>
            {images.map((image, index) => (
              <figure className="dest-gallery-slide" key={`${image.image_path}-${index}`}>
                <img
                  src={resolveImage(image.image_path)}
                  alt={image.alt_text || image.caption || "Traveller gallery photo"}
                  width="360"
                  height="240"
                  loading="lazy"
                  decoding="async"
                />
                {image.caption ? <figcaption>{image.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
          {images.length > 1 && (
            <button
              type="button"
              className="dest-gallery-nav dest-gallery-nav--next"
              onClick={() => scrollGallery(1)}
              aria-label="Next gallery images"
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function BaliWAIcon() {
  return (
    <svg viewBox="0 0 32 32" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.737 5.476 2.027 7.782L0 32l8.469-2.001A15.93 15.93 0 0016 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.267 13.267 0 01-6.747-1.841l-.484-.287-5.027 1.188 1.213-4.893-.315-.503A13.227 13.227 0 012.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.878c-.398-.199-2.355-1.162-2.72-1.295-.365-.133-.631-.199-.897.199-.266.398-1.029 1.295-1.261 1.561-.232.266-.465.299-.863.1-.398-.199-1.681-.619-3.203-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.698.199-.233.266-.399.398-.665.133-.266.066-.499-.033-.698-.1-.199-.897-2.162-1.229-2.96-.324-.777-.653-.672-.897-.684l-.765-.013c-.266 0-.698.1-1.063.499-.365.398-1.394 1.362-1.394 3.322s1.427 3.854 1.626 4.12c.199.266 2.808 4.287 6.803 6.013.951.411 1.693.656 2.271.839.954.304 1.823.261 2.509.158.765-.114 2.355-.962 2.688-1.892.333-.93.333-1.727.233-1.892-.099-.166-.365-.266-.763-.465z" />
    </svg>
  );
}

function StickyMobileCTA({ stickyLabel, stickyPrice, waHref, onQuote, destinationName }) {
  return (
    <div className="bali-sticky-cta" role="complementary" aria-label="Quick booking bar">
      <div className="bali-sticky-price">
        <span className="bali-sticky-from">{stickyLabel}</span>
        <strong>
          {stickyPrice}
          {!String(stickyPrice).toLowerCase().includes("person") && <span>/person</span>}
        </strong>
      </div>
      <div className="bali-sticky-btns">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="bali-sticky-wa"
          aria-label={`Chat on WhatsApp about ${destinationName}`}
          onClick={() => trackContact({ channel: "dest_sticky_whatsapp", contentName: destinationName })}
        >
          <BaliWAIcon />
        </a>
        <Button size="sm" onClick={onQuote}>
          Get Quote
        </Button>
      </div>
    </div>
  );
}

export default function DestinationDetails() {
  const { id, slug } = useParams();
  const identifier = slug || id;
  const seoProfile = useMemo(() => getDestinationSeoProfile(identifier), [identifier]);

  const [destination, setDestination] = useState(null);
  const [fallbackPackages, setFallbackPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiDegraded, setApiDegraded] = useState(false);
  const [error, setError] = useState("");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryPkg, setInquiryPkg] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("All");
  const timerRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function fetchWithRetry() {
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          return await destinationService.get(identifier);
        } catch (err) {
          lastErr = err;
          if (err?.response?.status === 404) throw err;
          await new Promise((r) => setTimeout(r, 350));
        }
      }
      throw lastErr;
    }

    async function loadDestination() {
      setLoading(true);
      setError("");
      setApiDegraded(false);
      setActiveCategoryFilter("All");
      try {
        const data = await fetchWithRetry();
        if (!active) return;
        setDestination(data);

        // Also fetch live packages for this destination so every package appears cleanly
        const destName = data?.name || seoProfile?.name || identifier;
        packageService
          .listPaginated({ destination: destName }, 1, 24)
          .then(({ data: pkgList }) => {
            if (active && Array.isArray(pkgList)) setFallbackPackages(pkgList);
          })
          .catch(() => {
            if (active) setFallbackPackages([]);
          });
      } catch (err) {
        if (!active) return;
        // Graceful fallback: if we have a reusable SEO profile for this destination,
        // keep the page helpful and load live packages instead of showing an empty error screen.
        if (seoProfile) {
          setApiDegraded(true);
          setDestination({
            slug: seoProfile.slug,
            name: seoProfile.name,
            country: seoProfile.country,
            destination_type: seoProfile.destinationType,
            image_url: seoProfile.fallbackImage,
            hero_title: seoProfile.h1,
            hero_subtitle: seoProfile.heroIntro,
            description: seoProfile.metaDescription,
            meta_title: seoProfile.seoTitle,
            meta_description: seoProfile.metaDescription,
            canonical_url: `${SITE_URL}${seoProfile.canonicalPath}`,
            seo_keywords: seoProfile.keywords,
            wa_message: seoProfile.waMessage,
            package_sections: {},
            faqs: seoProfile.faqs,
          });
          packageService
            .listPaginated({ destination: seoProfile.name }, 1, 24)
            .then(({ data: pkgList }) => {
              if (active && Array.isArray(pkgList)) setFallbackPackages(pkgList);
            })
            .catch(() => {
              if (active) setFallbackPackages([]);
            });
        } else {
          setError(err?.response?.data?.error || "Unable to load this destination right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDestination();
    return () => {
      active = false;
    };
  }, [identifier, seoProfile]);

  useEffect(() => {
    document.documentElement.classList.add("bali-promo-page-active");
    return () => document.documentElement.classList.remove("bali-promo-page-active");
  }, []);

  const openQuote = useCallback((pkg = null) => {
    setInquiryPkg(pkg);
    setShowInquiryModal(true);
  }, []);

  const closeQuote = useCallback(() => {
    setShowInquiryModal(false);
    setInquiryPkg(null);
  }, []);

  // Merge all unique real packages from CMS sections + /api/packages?destination=...
  const allPackages = useMemo(() => {
    const byId = new Map();
    const sections = destination?.package_sections || {};
    Object.values(sections).forEach((list) => {
      if (!Array.isArray(list)) return;
      list.forEach((pkg) => {
        if (pkg && pkg.assignment_active !== false) {
          const key = pkg.id || pkg.slug;
          if (key && !byId.has(key)) byId.set(key, pkg);
        }
      });
    });
    fallbackPackages.forEach((pkg) => {
      const key = pkg?.id || pkg?.slug;
      if (key && !byId.has(key)) byId.set(key, pkg);
    });
    return Array.from(byId.values());
  }, [destination, fallbackPackages]);

  const packageTypes = useMemo(() => {
    const set = new Set();
    allPackages.forEach((pkg) => {
      if (pkg.package_type) {
        String(pkg.package_type)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => set.add(t));
      }
    });
    return ["All", ...Array.from(set)];
  }, [allPackages]);

  const filteredPackages = useMemo(() => {
    if (activeCategoryFilter === "All") return allPackages;
    return allPackages.filter((pkg) =>
      String(pkg.package_type || "")
        .toLowerCase()
        .includes(activeCategoryFilter.toLowerCase())
    );
  }, [allPackages, activeCategoryFilter]);

  // Compute genuine starting price strictly from real DB packages
  const computedStartingPrice = useMemo(() => {
    const prices = allPackages.map(getPackageSellingPrice).filter((p) => p > 0);
    if (prices.length > 0) return Math.min(...prices);
    const cmsPrice = Number(destination?.starting_price || 0);
    return cmsPrice > 0 ? Math.round(cmsPrice) : 0;
  }, [allPackages, destination]);

  // Combine CMS FAQs + reusable profile FAQs (deduplicated)
  const activeFaqs = useMemo(() => {
    const seen = new Set();
    const merged = [];
    const cmsFaqs = Array.isArray(destination?.faqs) ? destination.faqs : [];
    const profileFaqs = Array.isArray(seoProfile?.faqs) ? seoProfile.faqs : [];
    [...cmsFaqs, ...profileFaqs].forEach((faq) => {
      if (!faq || faq.is_active === false || !faq.question || !faq.answer) return;
      const key = faq.question.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(faq);
      }
    });
    return merged;
  }, [destination, seoProfile]);

  const destinationName = destination?.name || seoProfile?.name || "Destination";
  const slides = useMemo(() => {
    if (Array.isArray(destination?.hero_slides) && destination.hero_slides.length > 0) {
      return destination.hero_slides.map((slide, index) => ({
        src: resolveImage(slide.src),
        pos: slide.pos || "50% 40%",
        label: slide.label || `${destinationName} view ${index + 1}`,
      }));
    }
    const primaryImg = resolveImage(
      destination?.hero_image || destination?.image_url || seoProfile?.fallbackImage
    );
    return [{ src: primaryImg, pos: "50% 40%", label: destinationName }];
  }, [destination, destinationName, seoProfile]);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    timerRef.current = setInterval(
      () => setActiveSlide((current) => (current + 1) % slides.length),
      4800
    );
    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  if (loading) {
    return (
      <div className="dest-page-state" aria-busy="true">
        Loading {seoProfile?.name || "destination"} tour packages...
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="dest-page-state error">
        <div className="dest-error-card">
          <h1>Destination temporarily unavailable</h1>
          <p>{error || "We could not find this destination right now."}</p>
          <div className="dest-error-actions">
            <Button onClick={() => window.location.reload()}>Try Again</Button>
            <Button as={Link} to="/tours" variant="secondary">
              Browse All Tour Packages
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const resolvedSlug = destination.slug || seoProfile?.slug || identifier;
  const canonicalPath = seoProfile?.canonicalPath || `/destinations/${resolvedSlug}`;
  const seoTitle =
    seoProfile?.seoTitle ||
    destination.meta_title ||
    `${destinationName} Tour Packages | CITraveller`;
  const seoDescription =
    seoProfile?.metaDescription ||
    destination.meta_description ||
    destination.description ||
    `Explore customised ${destinationName} tour packages with CITraveller.`;
  const heroH1 =
    seoProfile?.h1 ||
    destination.hero_title ||
    `${destinationName} Tour Packages`;
  const heroIntro =
    seoProfile?.heroIntro ||
    destination.hero_subtitle ||
    destination.description ||
    "";
  const seoImage = slides[0]?.src || `${SITE_URL}/og-hero.jpg`;
  const waMsg = encodeURIComponent(
    seoProfile?.waMessage ||
      destination.wa_message ||
      `Hi CITraveller! I'm interested in ${destinationName} tour packages.`
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;
  const stickyLabel = `${destinationName} from`;
  const stickyPrice = computedStartingPrice > 0 ? formatInr(computedStartingPrice) : "";

  const isInternational =
    String(destination.destination_type || seoProfile?.destinationType || "").toLowerCase() ===
    "international";
  const parentHub = seoProfile?.parentHub || {
    name: isInternational ? "International Tours" : "Domestic Tours",
    path: isInternational ? "/international-destinations" : "/domestic-destinations",
  };

  const seoContentHtml = sanitizeHtml(
    destination.seo_content_body || destination.about_description || ""
  );
  const faqJsonLd = activeFaqs.length
    ? faqSchema(activeFaqs.map((faq) => [faq.question, faq.answer]))
    : null;
  const tripSchema = destinationTourPackageSchema({
    primaryKeyword: `${destinationName} Tour Packages`,
    promise: seoDescription,
    image: seoImage,
    startingPrice: computedStartingPrice > 0 ? String(computedStartingPrice) : "",
    pillarPath: canonicalPath,
    highlights: (seoProfile?.subDestinations || []).map((d) => d.name),
  });

  return (
    <div className="bali-promo-page dest-landing-page">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={canonicalPath}
        canonicalUrl={seoProfile ? `${SITE_URL}${canonicalPath}` : destination.canonical_url}
        keywords={seoProfile?.keywords || destination.seo_keywords}
        image={seoImage}
        imageAlt={`${destinationName} tour packages — CITraveller`}
        type="website"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: parentHub.name, path: parentHub.path },
            { name: destinationName, path: canonicalPath },
          ]),
          tripSchema,
          faqJsonLd,
        ]}
      />

      {/* ── SECTION 1: HERO ────────────────────────────────────────────────── */}
      <section className="bali-hero dest-seo-hero" aria-label={`${destinationName} tour packages hero`}>
        <div className="bali-hero-bg" aria-hidden="true">
          {slides.map((slide, index) =>
            slide.src ? (
              <img
                key={`${slide.label}-${index}`}
                src={slide.src}
                alt={index === 0 ? `${destinationName} scenic landscape – ${destinationName} tour packages` : ""}
                width="1440"
                height="640"
                className={`bali-hero-img${index === activeSlide ? " bali-hero-img--active" : ""}`}
                style={{ objectPosition: slide.pos }}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                decoding={index === 0 ? "sync" : "async"}
              />
            ) : (
              <div
                key={`${slide.label}-${index}`}
                className={`bali-hero-img bali-hero-img--placeholder${index === activeSlide ? " bali-hero-img--active" : ""}`}
              />
            )
          )}
        </div>
        <div className="bali-hero-overlay" aria-hidden="true" />

        <div className="container hero-grid">
          <div className="hero-content dest-hero-content">
            <nav className="dest-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to={parentHub.path}>{parentHub.name}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{destinationName}</span>
            </nav>

            <h1>{heroH1}</h1>

            {heroIntro ? <p className="bali-hero-sub">{heroIntro}</p> : null}

            {computedStartingPrice > 0 ? (
              <div className="dest-hero-price-pill">
                <Sparkles size={15} aria-hidden="true" />
                <span>
                  Starting from <strong>{formatInr(computedStartingPrice)}</strong> / person
                  {allPackages.length > 0 ? ` · ${allPackages.length} Customisable Packages` : ""}
                </span>
              </div>
            ) : null}

            <div className="hero-actions">
              <Button size="lg" onClick={() => openQuote()}>
                Plan Your {destinationName} Trip <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button
                as="a"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
                size="lg"
                onClick={() => trackContact({ channel: "dest_hero_whatsapp", contentName: destinationName })}
              >
                <MessageCircle size={18} aria-hidden="true" /> WhatsApp Enquiry
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Trust Strip (no fabricated ratings or counts) */}
      <div className="bali-trust-strip">
        <div className="container bali-trust-inner">
          {HONEST_TRUST_STRIP.map((item) => (
            <span key={item}>
              <ShieldCheck size={15} aria-hidden="true" /> {item}
            </span>
          ))}
        </div>
      </div>

      {apiDegraded ? (
        <div className="container dest-degraded-note" role="status">
          Showing saved {destinationName} overview while live destination details reconnect.
        </div>
      ) : null}

      <div className="dest-page-body">
        {/* ── SECTION 2: DYNAMIC TOUR PACKAGES ─────────────────────────────── */}
        <section
          className="dest-landing-section dest-packages-section"
          id="packages"
          aria-labelledby="dest-packages-heading"
        >
          <div className="container">
            <div className="dest-section-head">
              <div>
                <h2 id="dest-packages-heading">{destinationName} Tour Packages</h2>
                <p>
                  Handpicked {destinationName} holiday itineraries with hotels, private transfers,
                  and sightseeing—customisable to your travel dates and departure city.
                </p>
              </div>
              <Link to={`/tours?q=${encodeURIComponent(destinationName)}`} className="dest-section-link">
                View All {destinationName} Packages <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {packageTypes.length > 2 ? (
              <div className="dest-filter-tabs" role="tablist" aria-label="Filter packages by type">
                {packageTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    role="tab"
                    aria-selected={activeCategoryFilter === type}
                    className={`dest-filter-tab${activeCategoryFilter === type ? " is-active" : ""}`}
                    onClick={() => setActiveCategoryFilter(type)}
                  >
                    {type === "All" ? `All Packages (${allPackages.length})` : type}
                  </button>
                ))}
              </div>
            ) : null}

            {filteredPackages.length > 0 ? (
              <div className="dest-pkg-grid">
                {filteredPackages.map((pkg) => (
                  <DestinationPackageCard
                    key={pkg.id || pkg.slug}
                    pkg={pkg}
                    destinationName={destinationName}
                    onEnquire={openQuote}
                  />
                ))}
              </div>
            ) : (
              <div className="dest-empty-packages">
                <p>
                  Looking for a tailored {destinationName} itinerary? Share your dates and our
                  travel planners will send custom hotel and route options.
                </p>
                <Button onClick={() => openQuote()}>Request Custom {destinationName} Quote</Button>
              </div>
            )}
          </div>
        </section>

        {/* ── SECTION 3: EXPLORE SUB-DESTINATIONS ─────────────────────────── */}
        {seoProfile?.subDestinations?.length > 0 ? (
          <section
            className="dest-landing-section dest-subdest-section"
            aria-labelledby="dest-explore-heading"
          >
            <div className="container">
              <div className="dest-section-head">
                <div>
                  <h2 id="dest-explore-heading">Explore {destinationName} Destinations</h2>
                  <p>
                    From misty tea hills to calm backwaters and coastal cliffs, explore the top
                    regions covered in our {destinationName} holiday packages.
                  </p>
                </div>
              </div>
              <div className="dest-subdest-grid">
                {seoProfile.subDestinations.map((place) => (
                  <Link key={place.name} to={place.href} className="dest-subdest-card">
                    <div className="dest-subdest-media">
                      <img
                        src={resolveImage(place.image)}
                        alt={place.alt}
                        width="380"
                        height="240"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="dest-subdest-body">
                      <h3>{place.name}</h3>
                      <p>{place.tagline}</p>
                      <span className="dest-subdest-cta">
                        Explore {place.name} Tours <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* ── SECTION 4: PACKAGES BY TRAVEL CATEGORY ──────────────────────── */}
        {seoProfile?.travelCategories?.length > 0 ? (
          <section
            className="dest-landing-section dest-categories-section"
            aria-labelledby="dest-categories-heading"
          >
            <div className="container">
              <div className="dest-section-head">
                <div>
                  <h2 id="dest-categories-heading">{destinationName} Packages by Travel Category</h2>
                  <p>
                    Pick a travel style that fits your trip—whether you are planning a romantic
                    honeymoon, family vacation, or group getaway.
                  </p>
                </div>
              </div>
              <div className="dest-cat-grid">
                {seoProfile.travelCategories.map((cat) => (
                  <Link key={cat.title} to={cat.href} className="dest-cat-card">
                    <div className="dest-cat-icon" aria-hidden="true">
                      <Compass size={20} />
                    </div>
                    <h3>{cat.title}</h3>
                    <p>{cat.description}</p>
                    <span className="dest-cat-link">
                      Explore Packages <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* ── SECTION 5: INFORMATIONAL TRAVELLER GUIDE ────────────────────── */}
        {seoProfile?.guideSections?.length > 0 ? (
          <section
            className="dest-landing-section dest-guide-section"
            aria-labelledby="dest-guide-heading"
          >
            <div className="container dest-narrow">
              <h2 id="dest-guide-heading">Complete {destinationName} Travel Guide</h2>

              <div className="dest-guide-stack">
                {seoProfile.guideSections.map((sec) => (
                  <article key={sec.id} id={sec.id} className="dest-guide-block">
                    <h3>{sec.heading}</h3>
                    {sec.paragraphs?.map((para, idx) => (
                      <p key={`${sec.id}-p-${idx}`}>{para}</p>
                    ))}
                    {sec.subsections?.length > 0 ? (
                      <div className="dest-guide-subgrid">
                        {sec.subsections.map((sub) => (
                          <div key={sub.title} className="dest-guide-subcard">
                            <h4>{sub.title}</h4>
                            <p>{sub.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {sec.bullets?.length > 0 ? (
                      <ul className="dest-guide-bullets">
                        {sec.bullets.map((item, idx) => (
                          <li key={`${sec.id}-b-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                ))}
              </div>

              {(seoProfile.relatedGuides?.length > 0 || seoProfile.relatedDestinations?.length > 0) ? (
                <div className="dest-internal-links-box">
                  {seoProfile.relatedGuides?.length > 0 ? (
                    <div className="dest-links-group">
                      <h3>Helpful {destinationName} Travel Guides</h3>
                      <ul>
                        {seoProfile.relatedGuides.map((guide) => (
                          <li key={guide.href}>
                            <Link to={guide.href}>{guide.title} →</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {seoProfile.relatedDestinations?.length > 0 ? (
                    <div className="dest-links-group">
                      <h3>Explore More Tour Packages</h3>
                      <div className="dest-links-pills">
                        {seoProfile.relatedDestinations.map((rel) => (
                          <Link key={rel.href} to={rel.href} className="dest-link-pill">
                            {rel.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : destination.seo_content_enabled && seoContentHtml ? (
          <DestinationSeoContent
            title={destination.seo_content_title || `About ${destinationName} Tour Packages`}
            html={seoContentHtml}
          />
        ) : null}

        {/* ── SECTION 6: FAQS ──────────────────────────────────────────────── */}
        <DestinationFaq destinationName={destinationName} faqs={activeFaqs} />

        {/* Optional CMS Travellers Gallery */}
        <DestinationGallery enabled={destination.gallery_enabled} gallery={destination.gallery || []} />

        {/* ── SECTION 7: FINAL CUSTOM TRIP ENQUIRY CTA ────────────────────── */}
        <section
          className="dest-landing-section dest-final-cta-section"
          id="plan-trip"
          aria-labelledby="dest-final-cta-heading"
        >
          <div className="container">
            <div className="dest-final-cta-grid">
              <div className="dest-final-cta-copy">
                <span className="dest-final-eyebrow">Customised {destinationName} Holidays</span>
                <h2 id="dest-final-cta-heading">
                  Plan Your Custom {destinationName} Trip With Our Experts
                </h2>
                <p>
                  Tell us your travel dates, group size, and preferences. Our destination
                  specialists will prepare a personalised {destinationName} itinerary and clear
                  quote—no obligation, no hidden charges.
                </p>
                <ul className="dest-final-cta-points">
                  <li><Check size={16} aria-hidden="true" /> Tailored routes from Mumbai, Pune, Delhi &amp; Bangalore</li>
                  <li><Check size={16} aria-hidden="true" /> Verified 3-star, 4-star &amp; luxury resorts + houseboats</li>
                  <li><Check size={16} aria-hidden="true" /> Dedicated private AC cab &amp; on-trip support</li>
                </ul>
                <div className="dest-final-direct">
                  <a
                    href="tel:+917030306620"
                    className="dest-direct-link"
                    onClick={() => trackContact({ channel: "dest_cta_call", contentName: destinationName })}
                  >
                    <Phone size={16} aria-hidden="true" /> Call +91 70303 06620
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dest-direct-link dest-direct-link--wa"
                    onClick={() => trackContact({ channel: "dest_cta_whatsapp", contentName: destinationName })}
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Chat on WhatsApp
                  </a>
                </div>
              </div>

              <div className="dest-final-cta-form-card">
                <h3>Get Your Free {destinationName} Quote</h3>
                <PackageQuoteForm
                  destination={destinationName}
                  packageName={`${destinationName} Tour Package`}
                  leadSource={`Destination Page - ${destinationName}`}
                  submitLabel="Submit Enquiry"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {stickyPrice ? (
        <StickyMobileCTA
          stickyLabel={stickyLabel}
          stickyPrice={stickyPrice}
          waHref={waHref}
          onQuote={() => openQuote()}
          destinationName={destinationName}
        />
      ) : null}

      <QuoteModal
        open={showInquiryModal}
        title={inquiryPkg ? `Get Quote – ${normalizeDisplayCopy(inquiryPkg.title)}` : `Plan Your ${destinationName} Trip`}
        subtitle="Share your details and our specialist will call you within 2 hours."
        onClose={closeQuote}
      >
        <PackageQuoteForm
          packageName={inquiryPkg?.title || `${destinationName} Tour Package`}
          packageId={inquiryPkg?.id || null}
          destination={destinationName}
          leadSource={`Destination Modal - ${destinationName}`}
          onClose={closeQuote}
        />
      </QuoteModal>
    </div>
  );
}
