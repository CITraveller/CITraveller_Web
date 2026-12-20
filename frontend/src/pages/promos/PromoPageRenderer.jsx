import "./BaliPromoPage.css";
import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { WHATSAPP_NUMBER } from "../../app/config";
import QuoteModal from "../../components/QuoteModal";
import InquiryForm from "../../components/InquiryForm";
import Button from "../../components/ui/Button";
import BaliPackageSection from "../../components/promos/BaliPackageSection";
import SeoHead from "../../seo/SeoHead";
import { uploadUrl } from "../../utils/imageUrl";
import { destinationService } from "../../services/destinationService";

function resolveSlideSrc(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/uploads/")) return uploadUrl(src.replace(/^\/uploads\//, ""));
  return uploadUrl(src);
}


function packageFiltersForPromo(promo, destName, category) {
  const pf = promo.package_filters || {};
  const destination = pf.destination || destName;
  return { destination, category };
}

const DEFAULT_TRUST_STRIP = [
  "⭐ 4.8 Rated",
  "🛡️ Verified Hotels",
  "✈️ 5000+ Happy Travellers",
  "🔒 Secure Booking",
  "🎯 100% Customized",
];

function normalizeRelatedConfig(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "number" || typeof item === "string") return { id: String(item), price: "" };
      return { id: String(item?.id || ""), price: item?.price || "" };
    })
    .filter((item) => item.id);
}

function getCountdownParts(target) {
  const diff = Math.max(0, target.getTime() - Date.now());
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes - days * 60 * 24) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}

function PromoDealSection({ deal, destination, onOpen }) {
  const fallbackDate = new Date(Date.now() + 13 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000 + 54 * 60 * 1000);
  const target = deal?.endsAt ? new Date(deal.endsAt) : fallbackDate;
  const [{ days, hours, minutes }, setCountdown] = useState(() =>
    getCountdownParts(Number.isNaN(target.getTime()) ? fallbackDate : target)
  );

  useEffect(() => {
    const realTarget = Number.isNaN(target.getTime()) ? fallbackDate : target;
    const timer = setInterval(() => setCountdown(getCountdownParts(realTarget)), 60000);
    setCountdown(getCountdownParts(realTarget));
    return () => clearInterval(timer);
  }, [deal?.endsAt]);

  if (deal?.enabled === false) return null;

  return (
    <section className="bali-deal-band" aria-label={`${destination} travel deal`}>
      <div className="container bali-deal-card">
        <div className="bali-deal-copy">
          <h2>{deal?.title || "Up to INR 54,000 OFF"}</h2>
          <div className="bali-deal-subline">
            <strong>{deal?.subtitle || "on selected trips"}</strong>
            {deal?.badge && <span>{deal.badge}</span>}
          </div>
          <p>{deal?.description || "Connect with our destination experts to get exciting discounts"}</p>
          <button type="button" onClick={onOpen}>{deal?.buttonLabel || "Know more about the Deal"}</button>
        </div>
        <div className="bali-deal-countdown">
          <p>Hurry - up Sale ends in!</p>
          <div className="bali-deal-clock">
            <div><strong>{String(days).padStart(2, "0")}</strong><span>Days</span></div>
            <div><strong>{String(hours).padStart(2, "0")}</strong><span>Hours</span></div>
            <div><strong>{String(minutes).padStart(2, "0")}</strong><span>Minutes</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RelatedDestinationsSection({ configs, destinations }) {
  const cards = configs
    .map((cfg) => ({ cfg, dest: destinations.find((d) => String(d.id) === String(cfg.id)) }))
    .filter((item) => item.dest);

  if (cards.length === 0) return null;

  return (
    <section className="bali-related-section" aria-labelledby="promo-related-destinations">
      <div className="container">
        <h2 id="promo-related-destinations">Popular Related Destinations</h2>
        <div className="bali-related-grid">
          {cards.map(({ cfg, dest }) => (
            <a key={dest.id} className="bali-related-card" href={`/destinations/${dest.slug || dest.id}`}>
              <img src={uploadUrl(dest.image_url)} alt={dest.name} loading="lazy" />
              <div>
                <h3>{dest.name}</h3>
                <p>Tour Packages</p>
                {cfg.price && <strong>Starts at {cfg.price}</strong>}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function PromoFaqSection({ faqs, destination }) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return (
    <section className="bali-bottom-faq" aria-labelledby="promo-faq-title">
      <div className="container bali-bottom-faq-inner">
        <h2 id="promo-faq-title">{destination} Tour FAQs</h2>
        <div className="bali-bottom-faq-list">
          {faqs.map((faq, index) => {
            const question = faq.q || faq.question;
            const answer = faq.a || faq.answer;
            if (!question) return null;
            return (
              <details key={`${question}-${index}`}>
                <summary>{question}</summary>
                {answer && <p>{answer}</p>}
              </details>
            );
          })}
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

/**
 * Renders a promo landing page from admin-managed config.
 */
export default function PromoPageRenderer({ promo }) {
  const destName = promo.destination_filter || promo.title || "Destination";
  const slides =
    Array.isArray(promo.hero_slides) && promo.hero_slides.length > 0
      ? promo.hero_slides.map((s, i) => ({
          src: resolveSlideSrc(s.src),
          pos: s.pos || "50% 40%",
          label: s.label || `Slide ${i + 1}`,
        }))
      : [{ src: "", pos: "50% 40%", label: destName }];

  const waMsg = encodeURIComponent(
    promo.wa_message || `Hi CITraveller! I'm interested in ${destName} tour packages.`
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;

  const stickyLabel = promo.sticky_label || `${destName} from`;
  const stickyPrice =
    promo.sticky_price ||
    promo.hero_headline_price?.replace(/^Starting @\s*/i, "") ||
    "₹29,999";

  const [activeSlide, setActiveSlide] = useState(0);
  const [showQuote, setShowQuote] = useState(false);
  const [showDealForm, setShowDealForm] = useState(false);
  const [quotePkg, setQuotePkg] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const timerRef = useRef(null);
  const relatedConfigs = normalizeRelatedConfig(promo.related_destinations);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    timerRef.current = setInterval(
      () => setActiveSlide((c) => (c + 1) % slides.length),
      4800
    );
    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  useEffect(() => {
    document.documentElement.classList.add("bali-promo-page-active");
    return () => document.documentElement.classList.remove("bali-promo-page-active");
  }, []);

  useEffect(() => {
    if (relatedConfigs.length === 0) return undefined;
    let active = true;
    destinationService
      .list({ limit: 200 })
      .then(({ data }) => {
        if (active) setDestinations(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setDestinations([]);
      });
    return () => {
      active = false;
    };
  }, [promo.id, promo.slug]);

  const openQuote = useCallback((pkg = null) => {
    setQuotePkg(pkg);
    setShowQuote(true);
  }, []);
  const closeQuote = useCallback(() => {
    setShowQuote(false);
    setQuotePkg(null);
  }, []);

  const seoImage = promo.seo_image ? resolveSlideSrc(promo.seo_image) : slides[0]?.src;

  return (
    <div className="bali-promo-page">
      <SeoHead
        title={promo.seo_title || `${promo.title} | CITraveller`}
        description={promo.seo_description || `Explore ${destName} tour packages with CITraveller.`}
        path={`/promos/${promo.slug}`}
        image={seoImage}
        type="website"
      />

      <section className="bali-hero" aria-label={`${destName} tour packages hero`}>
        <div className="bali-hero-bg" aria-hidden="true">
          {slides.map((slide, i) =>
            slide.src ? (
              <img
                key={slide.label + i}
                src={slide.src}
                alt=""
                className={`bali-hero-img${i === activeSlide ? " bali-hero-img--active" : ""}`}
                style={{ objectPosition: slide.pos }}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
              />
            ) : (
              <div
                key={slide.label + i}
                className={`bali-hero-img bali-hero-img--placeholder${i === activeSlide ? " bali-hero-img--active" : ""}`}
              />
            )
          )}
        </div>
        <div className="bali-hero-overlay" aria-hidden="true" />

        {slides.length > 1 && (
          <div className="bali-hero-dots" aria-label="Change hero slide">
            {slides.map((slide, i) => (
              <button
                key={slide.label}
                type="button"
                className={i === activeSlide ? "is-active" : ""}
                onClick={() => {
                  setActiveSlide(i);
                  clearInterval(timerRef.current);
                }}
                aria-label={`Show ${slide.label}`}
                aria-pressed={i === activeSlide}
              />
            ))}
          </div>
        )}

        <div className="container hero-grid">
          <div className="hero-content">
            {promo.hero_eyebrow && (
              <div className="bali-hero-eyebrow">
                <span className="bali-hero-eyebrow-dot" />
                {promo.hero_eyebrow}
              </div>
            )}
            <h1>
              <span className="bali-hero-h1-main">{promo.hero_headline_main || promo.title}</span>
              {promo.hero_headline_price && (
                <span className="bali-hero-h1-price">{promo.hero_headline_price}</span>
              )}
            </h1>
            {promo.hero_subcopy && <p className="bali-hero-sub">{promo.hero_subcopy}</p>}
            {Array.isArray(promo.hero_trust_lines) && promo.hero_trust_lines.length > 0 && (
              <div className="bali-hero-trust">
                {promo.hero_trust_lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
            )}
            <div className="hero-actions">
              <Button size="lg" onClick={() => openQuote()}>
                Plan My {destName} Trip <ArrowRight size={18} aria-hidden="true" />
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

      <div id="packages">
        <BaliPackageSection
          headingId="promo-honeymoon-heading"
          carouselId={`promo-honeymoon-${promo.slug}`}
          title="Honeymoon Tour Packages"
          filters={packageFiltersForPromo(promo, destName, "Honeymoon")}
          onGetQuote={openQuote}
        />
        <BaliPackageSection
          headingId="promo-family-heading"
          carouselId={`promo-family-${promo.slug}`}
          title="Family Tour Packages"
          filters={packageFiltersForPromo(promo, destName, "Family")}
          onGetQuote={openQuote}
        />
      </div>

      <PromoDealSection
        deal={promo.deal_section}
        destination={destName}
        onOpen={() => setShowDealForm(true)}
      />

      {promo.related_enabled !== false && <RelatedDestinationsSection configs={relatedConfigs} destinations={destinations} />}

      <PromoFaqSection faqs={promo.faqs} destination={destName} />

      <StickyMobileCTA
        stickyLabel={stickyLabel}
        stickyPrice={stickyPrice}
        waHref={waHref}
        onQuote={() => openQuote()}
      />

      <QuoteModal
        open={showQuote}
        title={quotePkg ? `Get Quote — ${quotePkg.title}` : `Plan Your ${destName} Trip`}
        subtitle="We'll call you within 2 hours with a custom quote"
        onClose={closeQuote}
      >
        <InquiryForm
          packageName={quotePkg?.title || `${destName} Tour Package`}
          packageId={quotePkg?.id || null}
          destination={destName}
          onClose={closeQuote}
        />
      </QuoteModal>

      <QuoteModal
        open={showDealForm}
        title={`Get the ${destName} Deal`}
        subtitle="Share your details and our expert will call you with the best available offer."
        onClose={() => setShowDealForm(false)}
      >
        <InquiryForm
          packageName={`${destName} Deal Banner`}
          destination={destName}
          leadSource="Deals banner"
          initialMessage={`Interested in the ${destName} deal banner offer.`}
          submitLabel="Connect with an expert"
          onClose={() => setShowDealForm(false)}
        />
      </QuoteModal>
    </div>
  );
}
