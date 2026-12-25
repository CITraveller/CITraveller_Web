import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { ChevronDown, Search } from "lucide-react";
import heroSeaImage from "../assets/hero-sea.webp";
import heroSeaImage768 from "../assets/hero-sea-768w.webp";
import heroBaliKelingking from "../assets/hero-bali-kelingking.webp";
import heroBaliKelingking768 from "../assets/hero-bali-kelingking-768w.webp";
import heroNusaPenidaTreehouse from "../assets/hero-nusa-penida-treehouse.webp";
import heroNusaPenidaTreehouse768 from "../assets/hero-nusa-penida-treehouse-768w.webp";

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
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  max-width: 680px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  padding: 8px 8px 8px 26px;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.34);
  box-sizing: border-box;

  .hero-search-field {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 2px;
  }

  label {
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.25;
    letter-spacing: -0.01em;
    cursor: pointer;
  }

  input {
    width: 100%;
    min-width: 0;
    border: none;
    background: transparent;
    color: #0f172a;
    font-size: 16px;
    line-height: 1.3;
    padding: 2px 0 0;
    outline: none;
  }

  input::placeholder {
    color: #64748b;
    opacity: 1;
  }

  button[type="submit"] {
    flex-shrink: 0;
    border: none;
    border-radius: 999px;
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    color: #000000;
    font-weight: 700;
    font-size: 15.5px;
    padding: 0 28px;
    min-height: 52px;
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
    border-radius: 22px;
    padding: 14px 16px;
    gap: 12px;
    margin: 0 auto 18px;

    .hero-search-field {
      width: 100%;
    }

    button[type="submit"] {
      width: 100%;
      min-height: 46px;
      padding: 0 20px;
      font-size: 15px;
    }
  }
`;

const HeroPopularLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 18px;
  position: relative;
  z-index: 2;

  .hero-popular-label {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.86);
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
  }

  .hero-popular-dest {
    background: none;
    border: none;
    border-bottom: 2px solid #ffb800;
    padding: 2px 0;
    color: #ffffff;
    font-size: 14px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
    transition: color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
  }

  .hero-popular-dest:hover {
    color: #ffd700;
    border-bottom-color: #ffd700;
    transform: translateY(-1px);
  }

  .hero-popular-all {
    background: none;
    border: none;
    padding: 2px 0;
    color: #ffffff;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
    transition: color 0.16s ease, opacity 0.16s ease;
  }

  .hero-popular-all:hover {
    color: #ffd700;
  }

  button:focus-visible {
    outline: 2px solid #ffd700;
    outline-offset: 4px;
    border-radius: 4px;
  }

  @media (max-width: 640px) {
    gap: 8px 14px;

    .hero-popular-label,
    .hero-popular-dest,
    .hero-popular-all {
      font-size: 13.5px;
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
    if (q) {
      navigate(`/tours?q=${encodeURIComponent(q)}`);
    } else {
      window.dispatchEvent(new CustomEvent("openQuoteModal"));
    }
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
          <h1>
            <span className="hero-title-main">You imagine it.</span>
            <span className="hero-title-accent">
              We make it <em className="hero-title-gold">beautiful.</em>
            </span>
          </h1>
          <p>
            No fixed itineraries. No crowded routes. Just thoughtfully crafted journeys to quieter, more authentic places, built entirely around you.
          </p>
          <HomeSearchForm onSubmit={handleHomeSubmit} role="search" aria-label="Plan your trip or search destinations">
            <div className="hero-search-field">
              <label htmlFor="hero-dest-input">Where would you like to go?</label>
              <input
                id="hero-dest-input"
                type="search"
                value={homeQuery}
                onChange={(e) => setHomeQuery(e.target.value)}
                placeholder="Kerala, Bali, Himachal, Vietnam"
              />
            </div>
            <button type="submit">Plan my trip</button>
          </HomeSearchForm>
          <HeroPopularLinks aria-label="Popular destination quick links">
            <span className="hero-popular-label">Popular now</span>
            {["Kerala", "Bali", "Himachal", "Vietnam"].map((dest) => (
              <button
                key={dest}
                type="button"
                className="hero-popular-dest"
                onClick={() => navigate(`/tours?q=${encodeURIComponent(dest)}`)}
              >
                {dest}
              </button>
            ))}
            <button
              type="button"
              className="hero-popular-all"
              onClick={() => navigate("/tours")}
            >
              See all packages
            </button>
          </HeroPopularLinks>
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
