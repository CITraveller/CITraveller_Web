import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { uploadUrl } from "../utils/imageUrl";
import "../styles/HomeBannerCarousel.css";

function resolveImage(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return uploadUrl(src);
}

function SlideLink({ to, children, className, ...props }) {
  if (!to) return <div className={className} {...props}>{children}</div>;
  if (/^https?:\/\//i.test(to)) {
    return <a className={className} href={to} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
  }
  return <Link className={className} to={to} {...props}>{children}</Link>;
}

export default function HomeBannerCarousel({ config }) {
  const slides = Array.isArray(config?.carousel_slides)
    ? config.carousel_slides.filter((slide) => slide?.image)
    : [];
  const [active, setActive] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!config?.enabled || slides.length <= 1) return undefined;
    timerRef.current = setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timerRef.current);
  }, [config?.enabled, slides.length]);

  if (!config?.enabled || slides.length === 0) return null;

  const goTo = (index) => {
    setActive((index + slides.length) % slides.length);
    clearInterval(timerRef.current);
  };

  return (
    <section className="home-banner-carousel" aria-label="Featured travel offers">
      <div className="container">
        <div className="home-banner-carousel-frame">
          {slides.map((slide, index) => (
            <SlideLink
              key={`${slide.image}-${index}`}
              to={slide.url}
              className={`home-banner-slide${index === active ? " is-active" : ""}`}
              aria-label={slide.alt || "View featured travel offer"}
            >
              <img src={resolveImage(slide.image)} alt={slide.alt || ""} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
            </SlideLink>
          ))}

          {slides.length > 1 && (
            <>
              <button type="button" className="home-banner-nav home-banner-nav--prev" onClick={() => goTo(active - 1)} aria-label="Previous banner">
                <FaChevronLeft aria-hidden="true" />
              </button>
              <button type="button" className="home-banner-nav home-banner-nav--next" onClick={() => goTo(active + 1)} aria-label="Next banner">
                <FaChevronRight aria-hidden="true" />
              </button>
              <div className="home-banner-dots" aria-hidden="true">
                {slides.map((slide, index) => (
                  <button
                    key={`${slide.image}-dot-${index}`}
                    type="button"
                    className={index === active ? "is-active" : ""}
                    onClick={() => goTo(index)}
                    aria-label={`Show banner ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
