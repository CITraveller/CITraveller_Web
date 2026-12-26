import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import Button from "./ui/Button";
import { uploadUrl } from "../utils/imageUrl";
import "../styles/DestinationShowcaseSection.css";

function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function resolveImage(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return uploadUrl(src);
}

export default function DestinationShowcaseSection({ config, destinations = [], fallbackImage = "" }) {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeDestinations = useMemo(() => destinations.filter((dest) => dest?.id), [destinations]);
  if (!config?.enabled || activeDestinations.length === 0) return null;

  const bannerImage = resolveImage(config.background_image) || fallbackImage || activeDestinations[0]?.image || "";
  const sectionTitleId = `destination-showcase-${config.section_key || config.title}`;

  const updateProgress = () => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setProgress(max > 0 ? Math.min(100, Math.max(0, (track.scrollLeft / max) * 100)) : 100);
    const card = track.querySelector(".destination-showcase-card");
    if (card) {
      const gap = 18;
      setActiveIndex(Math.round(track.scrollLeft / (card.offsetWidth + gap)));
    }
  };

  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector(".destination-showcase-card");
    const amount = card ? card.offsetWidth + 18 : 300;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  const scrollToIndex = (index) => {
    const track = trackRef.current;
    const card = track?.querySelector(".destination-showcase-card");
    if (!track || !card) return;
    track.scrollTo({ left: index * (card.offsetWidth + 18), behavior: "smooth" });
  };

  return (
    <section className="destination-showcase-section" aria-labelledby={sectionTitleId}>
      <div className="container">
        <div className="destination-showcase-shell">
          <div className="destination-showcase-banner">
            {bannerImage ? <img src={bannerImage} alt="" aria-hidden="true" loading="lazy" decoding="async" /> : null}
            <div className="destination-showcase-overlay" />
            <div className="destination-showcase-copy">
              <h2 id={sectionTitleId}>{config.title}</h2>
              {config.subtitle ? <p>{config.subtitle}</p> : null}
              {config.button_text ? (
                <Button as={Link} to={config.button_url || "/tours"} size="md">
                  {config.button_text}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="destination-showcase-carousel">
            <button type="button" className="destination-showcase-nav destination-showcase-nav--prev" onClick={() => scroll(-1)} aria-label="Previous destinations">
              <FaChevronLeft aria-hidden="true" />
            </button>
            <div
              className="destination-showcase-track"
              ref={trackRef}
              onScroll={updateProgress}
              aria-label={`${config.title} destinations`}
            >
              {activeDestinations.map((dest, index) => {
                const price = formatPrice(dest.starting_price);
                return (
                  <Link
                    key={dest.id}
                    to={`/destinations/${dest.slug || dest.id}`}
                    className="destination-showcase-card"
                    aria-label={`View ${dest.name} tour packages`}
                  >
                    <img
                      src={dest.image}
                      alt={`${dest.name} tour packages`}
                      width="280"
                      height="360"
                      sizes="(max-width: 640px) 72vw, 280px"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="destination-showcase-card-overlay">
                      <h3>{dest.name}</h3>
                      {price ? <p>Starting from {price}/-</p> : null}
                    </div>
                  </Link>
                );
              })}
            </div>
            <button type="button" className="destination-showcase-nav destination-showcase-nav--next" onClick={() => scroll(1)} aria-label="Next destinations">
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className="destination-showcase-progress" aria-hidden="true">
            <span style={{ width: `${Math.max(20, progress || 20)}%` }} />
          </div>

          <div className="destination-showcase-dots" aria-label={`${config.title} slide navigation`}>
            {activeDestinations.map((dest, index) => (
              <button
                key={`${dest.id}-dot`}
                type="button"
                className={index === activeIndex ? "is-active" : ""}
                onClick={() => scrollToIndex(index)}
                aria-label={`Show ${dest.name}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
