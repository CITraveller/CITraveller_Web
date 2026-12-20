import { useEffect, useRef, useState } from "react";
import Hero from "../components/Hero";
import FeaturedTours from "../components/FeaturedTours";
import Section from "../components/ui/Section";
import Heading from "../components/ui/Heading";
import { destinationService } from "../services/destinationService";
import { homeSectionService } from "../services/homeSectionService";
import { uploadUrl } from "../utils/imageUrl";
import FeaturedPackagesRow from "../components/FeaturedPackagesRow";
import HoneymoonHighlight from "../components/HoneymoonHighlight";
import DestinationShowcaseSection from "../components/DestinationShowcaseSection";
import HomeBannerCarousel from "../components/HomeBannerCarousel";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema, reviewSchema, websiteSchema, localBusinessSchema } from "../seo/schema";

const testimonials = [
  {
    name: "Prof. Ganpat Kale",
    trip: "Senior Special Sri Lanka",
    text: "Thank you, CITraveller, for planning such a wonderful and memorable trip for us. Every arrangement was handled perfectly, and the hotels and facilities were well maintained exactly as promised. We truly had an amazing experience, and these memories will stay with us forever. We strongly recommend CITraveller to anyone looking for a hassle-free and well-organized travel experience.",
  },
  {
    name: "Mr. Pramod Choudhary & Group",
    trip: "Kashmir & Delhi",
    text: "Our Kashmir & Delhi tour with CITraveller was truly an unforgettable experience. From smooth travel arrangements to comfortable hotel stays, everything was managed professionally and exactly as committed. The beauty of Kashmir and the vibrant experience of Delhi made this journey very special for our entire group. We appreciate the team's constant support and well planned coordination throughout the trip. Highly recommended for group and family tours.",
  },
  {
    name: "Abhipradnya Vahul",
    trip: "Best of Andaman (Family Trip)",
    text: "Our family trip to Andaman with CITraveller was beautifully planned and completely stress free. From hotel bookings to sightseeing and transfers, every arrangement was smooth and well organized. The entire trip was filled with memorable moments, scenic beaches, and quality family time. We especially appreciated the team's support and attention to detail throughout the journey. Thank you, CITraveller, for giving us such wonderful memories to cherish forever.",
  },
];

function TestimonialsSection() {
  const scrollRef = useRef(null);

  const scrollTestimonials = (direction) => {
    const container = scrollRef.current;
    if (!container) return;
    const card = container.querySelector(".home-testimonial-card");
    const amount = card ? card.offsetWidth + 14 : 360;
    container.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <Section variant="white" className="home-testimonials-section">
      <Heading
        align="center"
        title="Testimonials"
        subtitle="Real travellers sharing what made their CITraveller journeys simple, smooth, and memorable."
      />

      <div className="home-testimonial-carousel">
        <button
          type="button"
          className="home-testimonial-arrow"
          onClick={() => scrollTestimonials("left")}
          aria-label="Previous testimonials"
        >
          ‹
        </button>

        <div
          className="home-testimonial-scroll"
          aria-label="Traveller testimonials"
          ref={scrollRef}
        >
          {testimonials.map((item) => (
            <article className="home-testimonial-card" key={item.name}>
              <div className="home-testimonial-head">
                <span aria-hidden="true">{item.name.charAt(0)}</span>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.trip}</p>
                </div>
              </div>
              <div className="home-testimonial-stars" aria-label="5 star rating">
                ★★★★★
              </div>
              <p className="home-testimonial-text">{item.text}</p>
            </article>
          ))}
        </div>

        <button
          type="button"
          className="home-testimonial-arrow"
          onClick={() => scrollTestimonials("right")}
          aria-label="Next testimonials"
        >
          ›
        </button>
      </div>

      <style>{`
        .home-testimonials-section {
          padding: 34px 0;
          background: linear-gradient(180deg, #fff 0%, #fffaf0 100%);
        }

        .home-testimonials-section .ds-heading {
          margin: 0 auto 20px;
        }

        .home-testimonial-carousel {
          display: grid;
          grid-template-columns: 42px minmax(0, 1fr) 42px;
          gap: 12px;
          align-items: center;
        }

        .home-testimonial-arrow {
          width: 42px;
          height: 42px;
          border-radius: 999px;
          border: 1.5px solid var(--color-text-dark);
          background: #fff;
          color: var(--color-text-dark);
          display: grid;
          place-items: center;
          font-size: 30px;
          line-height: 1;
          cursor: pointer;
          transition: background 0.18s, transform 0.18s;
        }

        .home-testimonial-arrow:hover {
          background: #fffaf0;
          transform: translateY(-1px);
        }

        .home-testimonial-scroll {
          display: flex;
          gap: 14px;
          overflow-x: auto;
          scroll-snap-type: x proximity;
          padding: 2px;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .home-testimonial-scroll::-webkit-scrollbar {
          display: none;
        }

        .home-testimonial-card {
          flex: 0 0 min(360px, calc(100vw - 48px));
          scroll-snap-align: start;
          border: 1px solid var(--color-border-light);
          border-radius: 12px;
          background: rgba(255,255,255,0.92);
          padding: 18px;
          box-shadow: 0 10px 28px rgba(0,0,0,0.05);
        }

        .home-testimonial-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .home-testimonial-head > span {
          width: 38px;
          height: 38px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: var(--color-primary-gradient);
          color: #000;
          font-weight: 800;
        }

        .home-testimonial-head h3 {
          margin: 0;
          color: var(--color-text-dark);
          font-size: 15px;
          line-height: 1.2;
        }

        .home-testimonial-head p {
          margin: 3px 0 0;
          color: var(--color-text-light);
          font-size: 12px;
        }

        .home-testimonial-stars {
          color: #ffa500;
          letter-spacing: 2px;
          font-size: 14px;
          margin-bottom: 10px;
        }

        .home-testimonial-text {
          margin: 0;
          color: var(--color-text-light);
          font-size: 14px;
          line-height: 1.65;
        }

        @media (min-width: 1100px) {
          .home-testimonial-card {
            flex-basis: calc((100% - 28px) / 3);
          }
        }

        @media (max-width: 640px) {
          .home-testimonials-section {
            padding: 30px 0;
          }

          .home-testimonial-carousel {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .home-testimonial-arrow {
            width: 34px;
            height: 34px;
            font-size: 24px;
            position: absolute;
            z-index: 2;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(255,255,255,0.94);
          }

          .home-testimonial-arrow:first-child {
            left: 2px;
          }

          .home-testimonial-arrow:last-child {
            right: 2px;
          }

          .home-testimonial-carousel {
            position: relative;
          }

          .home-testimonial-scroll {
            padding: 0 42px;
            scroll-padding-left: 42px;
          }

          .home-testimonial-card {
            flex-basis: 100%;
            min-height: 230px;
            padding: 16px;
          }
        }
      `}</style>
    </Section>
  );
}

function SeoTravelSection() {
  const [expanded, setExpanded] = useState(false);
  const categories = [
    "Domestic Tour Packages in India",
    "International Holiday Packages",
    "Honeymoon Tour Packages",
    "Group Tours & Fixed Departures",
    "Customized Travel Packages",
    "Corporate Travel Solutions",
  ];

  return (
    <Section variant="white" className="home-seo-section">
      <div className="home-seo-layout">
        <div className={`home-seo-main${expanded ? " is-expanded" : ""}`} id="home-seo-content">
          <Heading title="Discover the Best Travel Packages with CITraveller – Celebrate India Traveller" />
          <p>
            Planning a trip today is no longer just about booking flights and hotels - it is about creating meaningful experiences. At CITraveller - Celebrate India Traveller, we bring together carefully designed travel packages that go beyond the basics and deliver journeys worth remembering.
          </p>
          <p>
            As a fast-growing travel company in India, CITraveller is built for modern travellers who expect flexibility, transparency, and curated experiences. Whether you're exploring India's cultural richness or heading to trending international destinations, our travel solutions are designed to match real travel expectations, not outdated tour formats.
          </p>

          <h3>Travel Beyond Destinations - Experience Every Journey</h3>
          <p>
            At CITraveller, we don't sell trips - we design experiences. Every travel package is structured to give you the right balance of exploration, comfort, and personalization. From iconic destinations to hidden gems, we ensure your itinerary is not rushed, not generic, and definitely not forgettable.
          </p>
          <p className="home-seo-highlight">
            People don't remember hotels and transfers - they remember experiences.
          </p>

          <h3>Why CITraveller is Becoming a Preferred Travel Partner in India</h3>
          <p>
            There are hundreds of travel companies. Most of them offer the same thing with different branding. CITraveller stands apart because we focus on execution, not just promises.
          </p>

          <div className="home-seo-points">
            <span>End-to-end travel planning</span>
            <span>Customised and flexible packages</span>
            <span>Domestic and international expertise</span>
            <span>Transparent pricing</span>
            <span>Experience-first itineraries</span>
          </div>

          <h3>Tailored Travel Packages for Every Type of Traveller</h3>
          <p>
            Not every traveller is the same, so every package should not be the same. CITraveller offers honeymoon getaways, family holidays, group tours, corporate travel, weekend escapes, short trips, and custom luxury experiences.
          </p>
          <p>
            Whether you want a relaxed holiday or an action-packed itinerary, we build travel plans that align with your expectations, not ours.
          </p>

          <h3>Explore India and the World with Confidence</h3>
          <p>
            CITraveller is committed to making travel simple, efficient, and enjoyable. From discovering India's diverse landscapes to exploring global destinations, we ensure every journey is planned with precision and executed with care.
          </p>

          <h3>Book Smart. Travel Better.</h3>
          <p>
            Your next trip should not be complicated. With CITraveller, you get access to thoughtfully designed travel packages that remove the stress and maximize the experience. All you need to do is choose your destination - we'll handle the rest.
          </p>
        </div>

        <button
          type="button"
          className="home-seo-toggle"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          aria-controls="home-seo-content"
        >
          {expanded ? "- Show Less" : "+ Read More"}
        </button>

        <aside className="home-seo-categories">
          <h3>Popular Travel Categories</h3>
          <div>
            {categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
          </div>
        </aside>
      </div>

      <style>{`
        .home-seo-section {
          padding: 34px 0 48px;
        }

        .home-seo-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 28px;
          align-items: start;
        }

        .home-seo-main {
          position: relative;
          max-width: 840px;
          max-height: 252px;
          overflow: hidden;
        }

        .home-seo-main::after {
          content: "";
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          height: 72px;
          background: linear-gradient(180deg, rgba(255,255,255,0), #fff 82%);
          pointer-events: none;
        }

        .home-seo-main.is-expanded {
          max-height: none;
          overflow: visible;
        }

        .home-seo-main.is-expanded::after {
          display: none;
        }

        .home-seo-main .ds-heading {
          margin-bottom: 16px;
        }

        .home-seo-main p {
          margin: 0 0 14px;
          color: var(--color-text-light);
          font-size: 15px;
          line-height: 1.75;
        }

        .home-seo-main h3,
        .home-seo-categories h3 {
          margin: 22px 0 10px;
          color: var(--color-text-dark);
          font-size: 20px;
          line-height: 1.25;
        }

        .home-seo-highlight {
          border-left: 3px solid #ffa500;
          padding: 10px 14px;
          background: #fffaf0;
          color: var(--color-text-dark) !important;
          font-weight: 700;
        }

        .home-seo-points {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin: 14px 0 6px;
        }

        .home-seo-points span,
        .home-seo-categories span {
          border: 1px solid var(--color-border-light);
          border-radius: 999px;
          padding: 9px 12px;
          background: #fff;
          color: var(--color-text-dark);
          font-size: 13px;
          font-weight: 600;
        }

        .home-seo-toggle {
          grid-column: 1;
          justify-self: end;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-top: -6px;
          padding: 8px 0;
          border: 0;
          background: transparent;
          color: var(--color-text-dark);
          font: inherit;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }

        .home-seo-toggle:hover {
          color: #d75b1f;
        }

        .home-seo-categories {
          grid-column: 2;
          grid-row: 1 / span 2;
          position: sticky;
          top: 100px;
          border: 1px solid var(--color-border-light);
          border-radius: 14px;
          padding: 18px;
          background: #fafafa;
        }

        .home-seo-categories h3 {
          margin-top: 0;
        }

        .home-seo-categories div {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        @media (max-width: 980px) {
          .home-seo-layout {
            grid-template-columns: 1fr;
          }

          .home-seo-toggle {
            grid-column: 1;
          }

          .home-seo-categories {
            grid-column: 1;
            grid-row: auto;
            position: static;
          }
        }

        @media (max-width: 640px) {
          .home-seo-section {
            padding: 28px 0 38px;
          }

          .home-seo-main {
            max-height: 300px;
          }

          .home-seo-main.is-expanded {
            max-height: none;
          }

          .home-seo-toggle {
            justify-self: start;
            margin-top: -10px;
          }

          .home-seo-points {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Section>
  );
}

function Home() {
  const [domesticDestinations, setDomesticDestinations] = useState([]);
  const [internationalDestinations, setInternationalDestinations] = useState([]);
  const [homeSections, setHomeSections] = useState({
    domestic: {
      section_key: "domestic",
      enabled: true,
      title: "India Trips",
      subtitle: "A Journey Through Time, Colour And Culture",
      button_text: "Explore",
      button_url: "/domestic-destinations",
      background_image: "",
    },
    international: {
      section_key: "international",
      enabled: true,
      title: "International Trips",
      subtitle: "Explore The World Beyond Borders",
      button_text: "Explore",
      button_url: "/international-destinations",
      background_image: "",
    },
    banner_carousel: {
      section_key: "banner_carousel",
      enabled: true,
      title: "Home Banner Carousel",
      subtitle: "",
      button_text: "",
      button_url: "",
      background_image: "",
      carousel_slides: [],
    },
  });

  useEffect(() => {
    return;
    destinationService
      .popular()
      .then((res) => {
        // API returns { data, pagination } — extract the array
        const data = Array.isArray(res) ? res : (res?.data ?? []);
        const mapped = data.map((item) => ({
          id: item.id,
          slug: item.slug,
          name: item.name,
          tours: `${item.package_count} tours`,
          image: uploadUrl(item.image_url),
          country: item.country,
        }));

        setDomesticDestinations(
          mapped
            .filter((item) => item.country?.toLowerCase() === "india")
            .slice(0, 6)
        );
        setInternationalDestinations(
          mapped
            .filter((item) => item.country?.toLowerCase() !== "india")
            .slice(0, 6)
        );
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const mapDestination = (item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      tours: `${item.package_count} tours`,
      image: uploadUrl(item.image_url),
      country: item.country,
      starting_price: item.starting_price,
    });

    destinationService
      .popularDomestic(1, 12)
      .then((res) => setDomesticDestinations((res?.data ?? []).map(mapDestination)))
      .catch((err) => console.error(err));

    destinationService
      .popularInternational(1, 12)
      .then((res) => setInternationalDestinations((res?.data ?? []).map(mapDestination)))
      .catch((err) => console.error(err));

    homeSectionService
      .getAll()
      .then((sections) => setHomeSections((prev) => ({ ...prev, ...sections })))
      .catch((err) => console.error(err));
  }, []);

  return (
    <>
      <SeoHead
        title="Customized Tour Packages India and International Holidays"
        description="Explore customized domestic and international tour packages with flexible itineraries, expert planning, transparent pricing and WhatsApp-first travel support."
        path="/"
        robots="index, follow, max-image-preview:large"
        schema={[
          breadcrumbSchema([{ name: "Home", path: "/" }]),
          reviewSchema(),
          websiteSchema(),
          localBusinessSchema(),
        ]}
      />
      <Hero />
      <HomeBannerCarousel config={homeSections.banner_carousel} />

      {/* ── Domestic Destinations ── */}
      <DestinationShowcaseSection
        config={homeSections.domestic}
        destinations={domesticDestinations}
      />

      {/* ── Featured Domestic Packages (below Domestic Destinations) ── */}
      <FeaturedPackagesRow
        title="Top Domestic Packages"
        subtitle="Our most popular India tour packages, handpicked for unforgettable trips."
        homepageSection="domestic"
      />

      {/* ── International Destinations ── */}
      <DestinationShowcaseSection
        config={homeSections.international}
        destinations={internationalDestinations}
      />

      {/* ── Featured International Packages (below International Destinations) ── */}
      <FeaturedPackagesRow
        title="Top International Packages"
        subtitle="Explore our most loved international holidays with expert planning and best prices."
        homepageSection="international"
      />

      {/* ── Explore Tours by Category ── */}
      {/* ── Honeymoon Highlight (below Categories) ── */}
      <HoneymoonHighlight />

      {/* ── All Featured Tours (existing tab-filtered section) ── */}
      <div style={{display:"none"}} aria-hidden="true"><FeaturedTours /></div>

      <TestimonialsSection />
      <SeoTravelSection />
    </>
  );
}

export default Home;
