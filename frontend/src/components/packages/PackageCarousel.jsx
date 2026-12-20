import { useRef } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import PackageCarouselCard from "./PackageCarouselCard";
import "../../styles/PackageCarousel.css";

/**
 * Horizontal scroller with prev/next arrows.
 */
export default function PackageCarousel({ packages, onGetQuote, ariaLabel = "Tour packages" }) {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    if (trackRef.current) {
      const card = trackRef.current.querySelector(".pkg-carousel-card");
      const cardW = card ? card.offsetWidth + 18 : 258;
      trackRef.current.scrollBy({ left: dir * cardW, behavior: "smooth" });
    }
  };

  if (!packages?.length) return null;

  return (
    <div className="pkg-carousel-wrap">
      <button
        type="button"
        className="pkg-carousel-nav pkg-carousel-nav--prev"
        aria-label="Previous packages"
        onClick={() => scroll(-1)}
      >
        <FaChevronLeft aria-hidden="true" />
      </button>
      <div
        ref={trackRef}
        className="pkg-carousel-track"
        role="list"
        aria-label={ariaLabel}
      >
        {packages.map((pkg) => (
          <PackageCarouselCard key={pkg.id} pkg={pkg} onGetQuote={onGetQuote} />
        ))}
      </div>
      <button
        type="button"
        className="pkg-carousel-nav pkg-carousel-nav--next"
        aria-label="Next packages"
        onClick={() => scroll(1)}
      >
        <FaChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}
