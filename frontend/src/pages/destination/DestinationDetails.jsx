import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./DestinationDetails.css";
import "../promos/BaliPromoPage.css";
import InquiryForm from "../../components/InquiryForm";
import QuoteModal from "../../components/QuoteModal";
import Button from "../../components/ui/Button";
import PackageCarousel from "../../components/packages/PackageCarousel";
import { destinationService } from "../../services/destinationService";
import { WHATSAPP_NUMBER } from "../../app/config";
import { uploadUrl } from "../../utils/imageUrl";
import SeoHead from "../../seo/SeoHead";
import { SITE_URL } from "../../seo/destinationClusters";
import { breadcrumbSchema, faqSchema } from "../../seo/schema";

const sectionConfig = [
  { key: "trending", title: (name) => `Trending ${name} Tours` },
  { key: "bestseller", title: (name) => `Best Selling ${name} Tour Packages` },
  { key: "honeymoon", title: (name) => `${name} Exotic Honeymoon` },
  { key: "family", title: (name) => `Family Vacation in ${name}` },
];

const DEFAULT_TRUST_STRIP = [
  "⭐ 4.8 Rated",
  "🛡️ Verified Hotels",
  "✈️ 5000+ Happy Travellers",
  "🔒 Secure Booking",
  "🎯 100% Customized",
];

const OLD_HERO_TRUST_LINES = new Set([
  "24x7 support",
  "24×7 support",
  "customized trips",
  "best price deals",
  "trusted experts",
]);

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

function cleanTrustLine(line = "") {
  return String(line).replace(/^[✓✔]\s*/u, "").trim();
}

function getHeroTrustLines(lines) {
  const cleaned = (Array.isArray(lines) ? lines : []).map(cleanTrustLine).filter(Boolean);
  if (!cleaned.length) return [];
  const oldDefaultCount = cleaned.filter((line) => OLD_HERO_TRUST_LINES.has(line.toLowerCase())).length;
  return oldDefaultCount >= 3 ? DEFAULT_TRUST_STRIP : cleaned;
}

function DestinationPackageSection({ title, packages, onGetQuote }) {
  const activePackages = (Array.isArray(packages) ? packages : []).filter((pkg) => pkg.assignment_active !== false);
  if (activePackages.length === 0) return null;
  const headingId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section className="dest-landing-section pkg-carousel-section" aria-labelledby={headingId}>
      <div className="container">
        <div className="pkg-carousel-hd bali-section-hd--left">
          <div className="pkg-carousel-hd-text">
            <h2 id={headingId}>{title}</h2>
          </div>
        </div>
        <PackageCarousel packages={activePackages} onGetQuote={onGetQuote} ariaLabel={title} />
      </div>
    </section>
  );
}

function DestinationFaq({ destinationName, faqs }) {
  const activeFaqs = faqs.filter((faq) => faq.is_active !== false && faq.question && faq.answer);
  if (activeFaqs.length === 0) return null;

  return (
    <section className="dest-landing-section dest-faq-section" aria-labelledby="destination-faq-title">
      <div className="container dest-narrow">
        <h2 id="destination-faq-title">Frequently Asked Questions About {destinationName} Tour Packages</h2>
        <div className="dest-faq-list">
          {activeFaqs.map((faq, index) => (
            <details key={`${faq.question}-${index}`}>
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
        <div className={`dest-rich-content${expanded ? " is-expanded" : ""}`} dangerouslySetInnerHTML={{ __html: html }} />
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
  const images = gallery.filter((image) => image.is_active !== false && image.image_path);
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
            <button type="button" className="dest-gallery-nav dest-gallery-nav--prev" onClick={() => scrollGallery(-1)} aria-label="Previous gallery images">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          <div className="dest-gallery-track" ref={galleryRef}>
          {images.map((image, index) => (
            <figure className="dest-gallery-slide" key={`${image.image_path}-${index}`}>
              <img
                src={resolveImage(image.image_path)}
                alt={image.alt_text || image.caption || "Traveller gallery image"}
                loading="lazy"
                decoding="async"
              />
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          ))}
          </div>
          {images.length > 1 && (
            <button type="button" className="dest-gallery-nav dest-gallery-nav--next" onClick={() => scrollGallery(1)} aria-label="Next gallery images">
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

function StickyMobileCTA({ stickyLabel, stickyPrice, waHref, onQuote }) {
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
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="bali-sticky-wa" aria-label="Chat on WhatsApp">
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
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryPkg, setInquiryPkg] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadDestination() {
      try {
        setLoading(true);
        setError("");
        const data = await destinationService.get(identifier);
        if (active) setDestination(data);
      } catch (err) {
        if (active) setError(err.response?.data?.error || "Unable to load this destination.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDestination();
    return () => {
      active = false;
    };
  }, [identifier]);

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

  const activeFaqs = useMemo(
    () => (destination?.faqs || []).filter((faq) => faq.is_active !== false && faq.question && faq.answer),
    [destination]
  );

  const destinationName = destination?.name || "Destination";
  const slides = useMemo(
    () => Array.isArray(destination?.hero_slides) && destination.hero_slides.length > 0
      ? destination.hero_slides.map((slide, index) => ({
          src: resolveImage(slide.src),
          pos: slide.pos || "50% 40%",
          label: slide.label || `Slide ${index + 1}`,
        }))
      : [{ src: resolveImage(destination?.hero_image || destination?.image_url), pos: "50% 40%", label: destinationName }],
    [destination, destinationName]
  );

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    timerRef.current = setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 4800);
    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  if (loading) return <div className="dest-page-state">Loading destination...</div>;
  if (error) return <div className="dest-page-state error">{error}</div>;
  if (!destination) return <div className="dest-page-state error">Destination not found.</div>;

  const seoImage = slides[0]?.src || `${SITE_URL}/og-hero.jpg`;
  const waMsg = encodeURIComponent(
    destination.wa_message || `Hi CITraveller! I'm interested in ${destinationName} tour packages.`
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;
  const stickyLabel = destination.sticky_label || `${destinationName} from`;
  const stickyPrice =
    destination.sticky_price ||
    destination.hero_headline_price?.replace(/^Starting @\s*/i, "") ||
    "";
  const seoContentHtml = sanitizeHtml(destination.seo_content_body || destination.about_description || "");
  const faqJsonLd = activeFaqs.length
    ? faqSchema(activeFaqs.map((faq) => [faq.question, faq.answer]))
    : null;

  return (
    <div className="bali-promo-page dest-landing-page">
      <SeoHead
        title={destination.meta_title || `${destinationName} Tour Packages`}
        description={destination.meta_description || destination.description || `Explore ${destinationName} tour packages with CITraveller.`}
        path={`/destinations/${destination.slug || destination.id}`}
        canonicalUrl={destination.canonical_url}
        keywords={destination.seo_keywords}
        image={seoImage}
        imageAlt={`${destinationName} tour packages — CITraveller`}
        type="website"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tours", path: "/tours" },
            { name: destinationName, path: `/destinations/${destination.slug || destination.id}` },
          ]),
          faqJsonLd,
        ]}
      />

      <section className="bali-hero" aria-label={`${destinationName} tour packages hero`}>
        <div className="bali-hero-bg" aria-hidden="true">
          {slides.map((slide, index) =>
            slide.src ? (
              <img
                key={`${slide.label}-${index}`}
                src={slide.src}
                alt=""
                className={`bali-hero-img${index === activeSlide ? " bali-hero-img--active" : ""}`}
                style={{ objectPosition: slide.pos }}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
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

        {slides.length > 1 && (
          <div className="bali-hero-dots" aria-label="Change hero slide">
            {slides.map((slide, index) => (
              <button
                key={`${slide.label}-dot-${index}`}
                type="button"
                className={index === activeSlide ? "is-active" : ""}
                onClick={() => {
                  setActiveSlide(index);
                  clearInterval(timerRef.current);
                }}
                aria-label={`Show ${slide.label}`}
                aria-pressed={index === activeSlide}
              />
            ))}
          </div>
        )}

        <div className="container hero-grid">
          <div className="hero-content">
            {destination.hero_eyebrow && (
              <div className="bali-hero-eyebrow">
                <span className="bali-hero-eyebrow-dot" />
                {destination.hero_eyebrow}
              </div>
            )}
            <h1>
              <span className="bali-hero-h1-main">{destination.hero_title || `${destinationName} Tour Packages`}</span>
              {destination.hero_headline_price && (
                <span className="bali-hero-h1-price">{destination.hero_headline_price}</span>
              )}
            </h1>
            {destination.hero_subtitle && <p className="bali-hero-sub">{destination.hero_subtitle}</p>}
            <div className="hero-actions">
              <Button size="lg" onClick={() => openQuote()}>
                {destination.hero_cta_text || `Plan My ${destinationName} Trip`} <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button as="a" href={waHref} target="_blank" rel="noopener noreferrer" variant="ghost" size="lg">
                WhatsApp Expert
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="bali-trust-strip">
        <div className="container bali-trust-inner">
          {DEFAULT_TRUST_STRIP.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>

      <main>
        {sectionConfig.map((section) => (
          <DestinationPackageSection
            key={section.key}
            title={section.title(destinationName)}
            packages={destination.package_sections?.[section.key] || []}
            onGetQuote={openQuote}
          />
        ))}

        {destination.seo_content_enabled && seoContentHtml ? (
          <DestinationSeoContent
            title={destination.seo_content_title || `About ${destinationName} Tour Packages`}
            html={seoContentHtml}
          />
        ) : null}

        <DestinationFaq destinationName={destinationName} faqs={destination.faqs || []} />
        <DestinationGallery enabled={destination.gallery_enabled} gallery={destination.gallery || []} />
      </main>

      {stickyPrice ? (
        <StickyMobileCTA
          stickyLabel={stickyLabel}
          stickyPrice={stickyPrice}
          waHref={waHref}
          onQuote={() => openQuote()}
        />
      ) : null}

      <QuoteModal
        open={showInquiryModal}
        title={inquiryPkg ? `Get Quote - ${inquiryPkg.title}` : `Plan Your ${destinationName} Trip`}
        subtitle="Share your details and our expert will call you with a custom quote."
        onClose={closeQuote}
      >
        <InquiryForm
          packageName={inquiryPkg?.title || `${destinationName} Tour Package`}
          packageId={inquiryPkg?.id || null}
          destination={destinationName}
          onClose={closeQuote}
        />
      </QuoteModal>
    </div>
  );
}
