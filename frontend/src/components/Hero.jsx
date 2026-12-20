import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { ArrowRight, ChevronDown } from "lucide-react";
import heroSeaImage from "../assets/hero-sea.webp";
import heroBaliKelingking from "../assets/hero-bali-kelingking.webp";
import heroNusaPenidaTreehouse from "../assets/hero-nusa-penida-treehouse.webp";
import Button from "./ui/Button";

const TourHeroSection = styled.div`
  h1 { font-size: 52px; line-height: 1.08; font-weight: 900; font-family: 'Playfair Display', serif; color: #ffffff; }
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: white;
  height: fit-content;
  padding: clamp(40px, 6vw, 80px) 5%;
`;

const TourSearchBox = styled.div`
  margin: 25px auto 0 auto;
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
  width: 90%;
  background-color: #fff;
  border-radius: 10px;
  padding: 1rem;
`;

const TourSearchInputWrapper = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 10px;
  padding: 0 20px;
  border: 1px solid #7b7979;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);

  input {
    flex: 1;
    border: none;
    padding: 15px 0;
    font-size: 15px;
    outline: none;
    color: #333;
  }

  .search-icon {
    margin-right: 10px;
    color: #666;
  }
`;

const TourSearchButton = styled.button`
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: #000;
  border: none;
  padding: 14px 28px;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }
`;

const TourCategoriesWrapper = styled.div`
  margin: 20px 5%;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
`;

const TourCategoryTag = styled.span`
  background: ${(props) => (props.$isActive ? "linear-gradient(135deg, #FFD700, #FFA500)" : "rgba(255, 255, 255, 0.1)")};
  border: ${(props) =>
    props.$isActive ? "2px solid #FFD700" : "2px solid rgba(255, 255, 255, 0.18)"};
  padding: 8px 15px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: 0.3s;
  color: ${(props) => (props.$isActive ? "#000" : "#fff")};

  &:hover {
    background: linear-gradient(135deg, #FFF3B0, #FFD700);
    color: #000;
  }
`;

function TourHero({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}) {
  const categories = ["Kerala", "Andaman", "Himachal", "Rajasthan", "North East", "Bali", "Vietnam", "Cambodia", "Laos", "Sri Lanka", "Thailand"];

  const handleScroll = () => {
    window.scrollTo({ top: 500, behavior: "smooth" });
  };

  return (
    <TourHeroSection>
      <TourSearchBox>
        <TourSearchInputWrapper>
          <span className="search-icon">Search</span>
          <input
            type="text"
            placeholder="Search by destination or tour name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </TourSearchInputWrapper>
        <TourSearchButton onClick={handleScroll}>Search</TourSearchButton>
      </TourSearchBox>
      <TourCategoriesWrapper>
        {categories.map((cat) => (
          <TourCategoryTag
            key={cat}
            $isActive={selectedCategory === cat}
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
  const heroSlides = [
    { src: heroBaliKelingking, label: "Kelingking Beach, Bali", className: "hero-bg-bali" },
    { src: heroNusaPenidaTreehouse, label: "Nusa Penida treehouse", className: "hero-bg-treehouse" },
    { src: heroSeaImage, label: "Coastal escape", className: "hero-bg-sea" },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <section className="hero hero-photo" id="hero">
      <div className="hero-bg-slider" aria-hidden="true">
        {heroSlides.map((slide, index) => (
          <img
            key={`${slide.className}-${index}`}
            className={`hero-bg ${slide.className} ${index === activeSlide ? "is-active" : ""}`}
            src={slide.src}
            alt=""
            width="1920"
            height="1080"
            fetchpriority={index === 0 ? "high" : "low"}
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
            <span className="hero-title-main">You Imagine It.</span>
            <span className="hero-title-accent">We Make It <span className="hero-title-gold">Beautiful.</span></span>
          </h1>
          <p>
            No fixed itineraries. No crowded routes. Just thoughtfully crafted journeys to quieter, more authentic places—built entirely around you.
          </p>
          <div className="hero-actions">
            <Button size="lg" onClick={() => window.dispatchEvent(new CustomEvent("openQuoteModal"))}>
              Plan My Trip <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate("/tours")}>
              Explore Packages
            </Button>
          </div>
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
