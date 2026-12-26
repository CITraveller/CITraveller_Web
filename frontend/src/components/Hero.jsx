import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Compass,
  Globe,
  Headphones,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import heroSeaImage from "../assets/hero-sea.webp";
import heroSeaImage768 from "../assets/hero-sea-768w.webp";
import heroBaliKelingking from "../assets/hero-bali-kelingking.webp";
import heroBaliKelingking768 from "../assets/hero-bali-kelingking-768w.webp";
import heroNusaPenidaTreehouse from "../assets/hero-nusa-penida-treehouse.webp";
import heroNusaPenidaTreehouse768 from "../assets/hero-nusa-penida-treehouse-768w.webp";
import Button from "./ui/Button";

const TourHeroSection = styled.div`
  h1 { font-size: 52px; line-height: 1.08; font-weight: 900; font-family: 'Playfair Display', serif; color: #ffffff; }
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: white;
  height: fit-content;
  padding: clamp(86px, 8vw, 110px) 5% clamp(28px, 4vw, 48px);
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 82px 16px 20px;
  }
`;

const TourSearchBox = styled.form`
  margin: 12px auto 0 auto;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  width: 100%;
  max-width: 960px;
  background-color: #fff;
  border-radius: 12px;
  padding: 10px;
  box-sizing: border-box;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
`;

const TourSearchInputWrapper = styled.div`
  flex: 1 1 220px;
  min-width: 0;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 10px;
  padding: 0 14px;
  border: 1px solid #cbd5e1;
  box-sizing: border-box;

  input {
    flex: 1 1 auto;
    min-width: 0;
    width: 100%;
    border: none;
    padding: 10px 0;
    min-height: 44px;
    font-size: 16px;
    outline: none;
    color: #0f172a;
    background: transparent;
    box-sizing: border-box;
  }

  .search-icon {
    flex-shrink: 0;
    margin-right: 10px;
    color: #64748b;
  }
`;

const TourSearchButton = styled.button`
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: #000000;
  border: none;
  padding: 10px 24px;
  min-height: 44px;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 700;
  font-size: 15px;
  box-shadow: 0 6px 16px rgba(255, 165, 0, 0.28);
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background: linear-gradient(135deg, #FFC800 0%, #F59E0B 100%);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0) scale(0.985);
  }

  @media (max-width: 520px) {
    width: 100%;
  }
`;

const TourCategoriesWrapper = styled.div`
  margin: 16px auto 0;
  max-width: 960px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding-bottom: 4px;
    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const TourCategoryTag = styled.button`
  flex-shrink: 0;
  background: ${(props) => (props.$isActive ? "linear-gradient(135deg, #FFD700, #FFA500)" : "rgba(255, 255, 255, 0.1)")};
  border: ${(props) =>
    props.$isActive ? "1.5px solid #FFD700" : "1.5px solid rgba(255, 255, 255, 0.2)"};
  padding: 8px 15px;
  min-height: 38px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: 0.25s;
  color: ${(props) => (props.$isActive ? "#000" : "#fff")};

  &:hover {
    background: linear-gradient(135deg, #FFF3B0, #FFD700);
    color: #000;
  }
`;

const HomeSearchForm = styled.form`
  position: relative;
  z-index: 5;
  margin: 0 auto 22px;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 720px;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 999px;
  padding: 6px 6px 6px 20px;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(8px);
  box-sizing: border-box;

  .hero-search-input-wrap {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .hero-search-icon {
    flex-shrink: 0;
    color: #475569;
  }

  input {
    flex: 1 1 auto;
    min-width: 0;
    width: 100%;
    border: none;
    background: transparent;
    color: #0f172a;
    font-size: 16px;
    line-height: 1.3;
    min-height: 44px;
    outline: none;
  }

  input::placeholder {
    color: #64748b;
    opacity: 1;
  }

  .hero-search-controls {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .hero-trip-select-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    border-left: 1px solid #e2e8f0;
    padding-left: 14px;
    padding-right: 4px;
  }

  select {
    appearance: none;
    -webkit-appearance: none;
    border: none;
    background: transparent;
    color: #0f172a;
    font-size: 14.5px;
    font-weight: 600;
    font-family: inherit;
    padding: 10px 24px 10px 2px;
    min-height: 44px;
    cursor: pointer;
    outline: none;
  }

  .hero-select-chevron {
    position: absolute;
    right: 6px;
    pointer-events: none;
    color: #475569;
  }

  button[type="submit"] {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: none;
    border-radius: 999px;
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    color: #000000;
    font-weight: 700;
    font-size: 15px;
    padding: 0 24px;
    min-height: 48px;
    cursor: pointer;
    white-space: nowrap;
    box-shadow: 0 6px 18px rgba(255, 165, 0, 0.32);
    transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
  }

  button[type="submit"]:hover {
    background: linear-gradient(135deg, #FFC800 0%, #F59E0B 100%);
    transform: translateY(-1px);
  }

  button[type="submit"]:active {
    transform: translateY(0) scale(0.985);
  }

  button[type="submit"]:focus-visible {
    outline: 3px solid #0f172a;
    box-shadow: 0 0 0 6px rgba(255, 215, 0, 0.65);
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
    border-radius: 18px;
    padding: 10px 12px 12px;
    gap: 10px;
    margin: 0 auto 16px;

    .hero-search-input-wrap {
      width: 100%;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }

    .hero-search-controls {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .hero-trip-select-wrap {
      border-left: none;
      border: 1px solid #e2e8f0;
      border-radius: 999px;
      padding: 0 12px;
      background: #f8fafc;
      width: 100%;
      box-sizing: border-box;
    }

    select {
      width: 100%;
      font-size: 14px;
      min-height: 44px;
      padding: 8px 20px 8px 2px;
    }

    button[type="submit"] {
      width: 100%;
      min-height: 44px;
      padding: 0 16px;
      font-size: 14.5px;
    }
  }
`;

const HeroTrustStrip = styled.div`
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px 0;
  position: relative;
  z-index: 2;

  .hero-trust-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0 18px;
    color: rgba(255, 255, 255, 0.94);
    font-size: 14px;
    font-weight: 500;
    text-shadow: 0 1px 10px rgba(0, 0, 0, 0.55);
    border-right: 1px solid rgba(255, 255, 255, 0.32);
  }

  .hero-trust-item:last-child {
    border-right: none;
  }

  .hero-trust-item svg {
    flex-shrink: 0;
    color: #ffffff;
    opacity: 0.95;
  }

  @media (max-width: 768px) {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
    width: 100%;
    max-width: 360px;

    .hero-trust-item {
      border-right: none;
      padding: 6px 10px;
      justify-content: flex-start;
      font-size: 12.5px;
      background: rgba(15, 23, 42, 0.38);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      backdrop-filter: blur(4px);
    }
  }
`;

function TourHero({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}) {
  const categories = ["Kerala", "Andaman", "Himachal", "Rajasthan", "North East", "Bali", "Vietnam", "Cambodia", "Laos", "Sri Lanka", "Thailand"];

  const handleSubmit = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 440, behavior: "smooth" });
  };

  return (
    <TourHeroSection>
      <TourSearchBox onSubmit={handleSubmit} role="search" aria-label="Search tour packages">
        <TourSearchInputWrapper>
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search by destination or tour name"
            placeholder="Search by destination or tour name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </TourSearchInputWrapper>
        <TourSearchButton type="submit">Search</TourSearchButton>
      </TourSearchBox>
      <TourCategoriesWrapper aria-label="Quick destination filters">
        {categories.map((cat) => (
          <TourCategoryTag
            type="button"
            key={cat}
            $isActive={selectedCategory === cat}
            aria-pressed={selectedCategory === cat}
            onClick={() =>
              setSelectedCategory(selectedCategory === cat ? "" : cat)
            }
          >
            {cat}
          </TourCategoryTag>
        ))}
      </TourCategoriesWrapper>
    </TourHeroSection>
  );
}

function HomeHero() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [homeQuery, setHomeQuery] = useState("");
  const [tripType, setTripType] = useState("all");
  const heroSlides = [
    { src: heroBaliKelingking, src768: heroBaliKelingking768, label: "Kelingking Beach, Bali", className: "hero-bg-bali" },
    { src: heroNusaPenidaTreehouse, src768: heroNusaPenidaTreehouse768, label: "Nusa Penida treehouse", className: "hero-bg-treehouse" },
    { src: heroSeaImage, src768: heroSeaImage768, label: "Coastal escape", className: "hero-bg-sea" },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const handleHomeSubmit = (e) => {
    e.preventDefault();
    const q = homeQuery.trim();
    if (tripType === "group") {
      navigate("/group-tours");
      return;
    }
    if (tripType === "domestic" && !q) {
      navigate("/domestic-destinations");
      return;
    }
    if (tripType === "international" && !q) {
      navigate("/international-destinations");
      return;
    }
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (tripType !== "all" && tripType !== "domestic" && tripType !== "international") {
      params.set("category", tripType);
    }
    const qs = params.toString();
    navigate(qs ? `/tours?${qs}` : "/tours");
  };

  return (
    <section className="hero hero-photo" id="hero">
      <div className="hero-bg-slider" aria-hidden="true">
        {heroSlides.map((slide, index) => (
          <img
            key={`${slide.className}-${index}`}
            className={`hero-bg ${slide.className} ${index === activeSlide ? "is-active" : ""}`}
            src={slide.src}
            srcSet={`${slide.src768} 768w, ${slide.src} 1280w`}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            width="1280"
            height="720"
            fetchPriority={index === 0 ? "high" : "low"}
            loading={index === 0 ? "eager" : "lazy"}
            decoding={index === 0 ? "sync" : "async"}
          />
        ))}
      </div>
      <div className="hero-slide-dots" aria-label="Change hero background image">
        {heroSlides.map((slide, index) => (
          <button
            key={`${slide.label}-${index}`}
            type="button"
            className={index === activeSlide ? "is-active" : ""}
            onClick={() => setActiveSlide(index)}
            aria-label={`Show ${slide.label} background`}
            aria-pressed={index === activeSlide}
          />
        ))}
      </div>
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-heading-wrap">
            <svg
              className="hero-plane-arc"
              viewBox="0 0 180 86"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 82 C 42 36, 94 14, 152 14"
                stroke="rgba(255,255,255,0.88)"
                strokeWidth="1.8"
                strokeDasharray="5 6"
                strokeLinecap="round"
              />
              <path
                d="M150 14 L161 9 L159 14 L173 12 L160 18 L163 23 L152 19 L146 24 L149 16 Z"
                fill="#ffffff"
              />
            </svg>
            <h1>
              <span className="hero-title-main">You Imagine It.</span>
              <span className="hero-title-accent">
                We Make It{" "}
                <span className="hero-title-script">
                  Beautiful.
                  <svg
                    className="hero-script-underline"
                    viewBox="0 0 220 18"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 12 C 62 3, 154 2, 216 14"
                      stroke="#FFD000"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>
          </div>

          <p>
            No fixed itineraries. No crowded routes. Just thoughtfully crafted journeys to quieter, more authentic places — built entirely around you.
          </p>

          <HomeSearchForm onSubmit={handleHomeSubmit} role="search" aria-label="Search destinations or tour packages">
            <div className="hero-search-input-wrap">
              <Search size={18} className="hero-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={homeQuery}
                onChange={(e) => setHomeQuery(e.target.value)}
                placeholder="Search Kerala, Bali, Himachal, Vietnam..."
                aria-label="Search destinations or tour packages"
              />
            </div>
            <div className="hero-search-controls">
              <div className="hero-trip-select-wrap">
                <select
                  aria-label="Trip type"
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                >
                  <option value="all">All Trips</option>
                  <option value="domestic">Domestic</option>
                  <option value="international">International</option>
                  <option value="Honeymoon">Honeymoon</option>
                  <option value="Family">Family</option>
                  <option value="group">Group Tours</option>
                </select>
                <ChevronDown size={15} className="hero-select-chevron" aria-hidden="true" />
              </div>
              <button type="submit">
                Search <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </HomeSearchForm>

          <div className="hero-actions">
            <Button size="lg" onClick={() => window.dispatchEvent(new CustomEvent("openQuoteModal"))}>
              <Calendar size={17} aria-hidden="true" /> Plan My Trip <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate("/tours")}>
              <Compass size={17} aria-hidden="true" /> Explore Packages
            </Button>
          </div>

          <HeroTrustStrip aria-label="Why travel with Celebrate India Traveller">
            <span className="hero-trust-item">
              <Globe size={16} aria-hidden="true" /> Global Destinations
            </span>
            <span className="hero-trust-item">
              <ShieldCheck size={16} aria-hidden="true" /> Trusted &amp; Safe
            </span>
            <span className="hero-trust-item">
              <Headphones size={16} aria-hidden="true" /> 24/7 Support
            </span>
            <span className="hero-trust-item">
              <Star size={16} aria-hidden="true" /> Memorable Experiences
            </span>
          </HeroTrustStrip>
        </div>
      </div>
      <button
        className="hero-scroll-cue"
        type="button"
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
        aria-label="Scroll to destinations"
      >
        <span>Scroll</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    </section>
  );
}

function Hero(props) {
  return props.variant === "tour" ? <TourHero {...props} /> : <HomeHero />;
}

export default Hero;
