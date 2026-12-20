import { Link } from "react-router-dom";
import {
  MapPin, Users, Award, Headphones,
  Plane, Hotel, Camera, FileText, Globe, ArrowRight,
  Shield, Star, Clock, CheckCircle, Heart
} from "lucide-react";
import Section from "../components/ui/Section";
import Heading from "../components/ui/Heading";
import Button from "../components/ui/Button";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";
import { BRAND_FACTS } from "../constants/brand";

// TODO(owner-confirm): Verify "5000+ Happy Travelers" and "200+ Destinations" in docs/open-questions.md
const stats = [
  { value: "5000+", label: "Happy Travelers", icon: Users },
  { value: "200+", label: "Destinations", icon: MapPin },
  { value: BRAND_FACTS.yearsExperience, label: "Years Experience", icon: Award },
  { value: "24×7", label: "Customer Support", icon: Headphones },
];

const services = [
  { icon: Hotel, title: "Hotel Accommodations", desc: "Handpicked stays from budget to luxury, tailored to your comfort and travel style." },
  { icon: Plane, title: "Flight Bookings", desc: "Domestic & international flight bookings with best-price guarantees and seamless connections." },
  { icon: Camera, title: "Sightseeing Experiences", desc: "Curated local experiences, guided tours, and hidden gems beyond the tourist trail." },
  { icon: FileText, title: "Passport & Visa Assistance", desc: "End-to-end support for visa applications, documentation, and travel authorizations." },
  { icon: Globe, title: "Transportation", desc: "Comfortable cabs, coaches, and private transfers for every leg of your journey." },
  { icon: MapPin, title: "Custom Itineraries", desc: "Tried-and-tested routes crafted around your interests, budget, and travel dates." },
];

const whyUs = [
  { icon: Shield, title: "Transparent Pricing", desc: "No hidden charges. What you see is exactly what you pay." },
  { icon: Star, title: "Expert-Crafted Plans", desc: "Every itinerary is designed by experienced travel professionals." },
  { icon: Headphones, title: "24×7 Global Support", desc: "Our team is available around the clock from anywhere in the world." },
  { icon: Heart, title: "Personalized Service", desc: "Solo, couple, family, or group — we tailor every trip to your needs." },
  { icon: CheckCircle, title: "Tried & Tested Routes", desc: "All packages are verified through real traveler experiences and reviews." },
  { icon: Clock, title: "Hassle-Free Planning", desc: "We handle every detail so you can focus entirely on the experience." },
];

/* ── Reusable label pill (matches Home page's uppercase category labels) ── */
function SectionLabel({ children }) {
  return (
    <span className="about-label">
      {children}
      <style>{`
        .about-label {
          display: inline-block;
          margin-bottom: 12px;
          padding: 5px 14px;
          border-radius: 999px;
          background: rgba(255,165,0,0.12);
          border: 1px solid rgba(255,165,0,0.28);
          color: #FFA500;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
        }
      `}</style>
    </span>
  );
}

export default function AboutUs() {
  return (
    <div style={{ background: "#fff" }}>
      <SeoHead
        title="About CITraveller — Customized India & International Holidays"
        description="Learn about CITraveller's customized domestic and international travel planning, transparent pricing, curated stays, and dedicated 24x7 support."
        path="/about"
        imageAlt="About CITraveller Travel Experts"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about" },
          ]),
        ]}
      />

      {/* ── HERO ── */}
      <section className="about-hero">
        <div className="about-hero-glow about-hero-glow--tr" />
        <div className="about-hero-glow about-hero-glow--bl" />

        <div className="about-hero-inner">
          <SectionLabel>Our Story</SectionLabel>
          <h1 className="about-hero-h1">
            Crafting Meaningful{" "}
            <span className="about-gradient-text">Travel Experiences</span>
          </h1>
          <p className="about-hero-sub">
            At CITraveller, travel is not just about visiting destinations — it's about understanding
            cultures, creating memories, and experiencing the true essence of every place you explore.
          </p>
          <Button
            variant="primary"
            as={Link}
            to="/contact"
            className="about-hero-cta"
          >
            Start Your Journey Today <ArrowRight size={17} />
          </Button>
        </div>

        <style>{`
          .about-hero {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%);
            color: #fff;
            padding: clamp(72px, 10vw, 120px) 16px clamp(56px, 8vw, 96px);
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          .about-hero-glow {
            position: absolute;
            border-radius: 50%;
            pointer-events: none;
          }
          .about-hero-glow--tr {
            top: -80px; right: -80px;
            width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(255,165,0,0.12), transparent 70%);
          }
          .about-hero-glow--bl {
            bottom: -60px; left: -60px;
            width: 300px; height: 300px;
            background: radial-gradient(circle, rgba(255,215,0,0.08), transparent 70%);
          }
          .about-hero-inner {
            position: relative;
            max-width: 780px;
            margin: 0 auto;
          }
          .about-hero-h1 {
            margin: 0 0 22px;
            font-size: clamp(34px, 5vw, 60px);
            font-weight: 800;
            line-height: 1.1;
            letter-spacing: -1px;
            color: #fff;
          }
          .about-gradient-text {
            background: linear-gradient(135deg, #FFD700, #FFA500);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .about-hero-sub {
            margin: 0 auto 36px;
            max-width: 600px;
            font-size: clamp(15px, 1.4vw, 18px);
            color: rgba(255,255,255,0.72);
            line-height: 1.75;
          }
          .about-hero-cta {
            display: inline-flex;
            align-items: center;
            gap: 7px;
          }
        `}</style>
      </section>

      {/* ── STATS ── */}
      <section className="about-stats">
        <div className="about-stats-grid">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="about-stat-item">
              <div className="about-stat-icon">
                <Icon size={22} color="#0f172a" />
              </div>
              <div className="about-stat-value">{value}</div>
              <div className="about-stat-label">{label}</div>
            </div>
          ))}
        </div>

        <style>{`
          .about-stats {
            background: linear-gradient(135deg, #FFF3B0, #FFD700);
            padding: clamp(32px, 5vw, 52px) 16px;
          }
          .about-stats-grid {
            max-width: 1100px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 24px;
          }
          .about-stat-item {
            text-align: center;
          }
          .about-stat-icon {
            width: 50px; height: 50px;
            border-radius: 50%;
            background: rgba(0,0,0,0.1);
            display: flex; align-items: center; justify-content: center;
            margin: 0 auto 12px;
          }
          .about-stat-value {
            font-size: clamp(26px, 4vw, 38px);
            font-weight: 800;
            color: #0f172a;
            line-height: 1;
          }
          .about-stat-label {
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-top: 5px;
          }
        `}</style>
      </section>

      {/* ── COMPANY STORY ── */}
      <Section variant="white" className="about-story-section">
        <div className="about-story-grid">
          <div className="about-story-left">
            <SectionLabel>Who We Are</SectionLabel>
            <Heading
              title={<>Born from a passion for <span style={{ color: "#FFA500" }}>India's Diversity</span></>}
            />
            <p className="about-body-text">
              Celebrate India Traveller (CITraveller) — formerly Balkrishna Holidays India OPC Pvt Ltd —
              was founded on a simple yet powerful idea:{" "}
              <strong>travel should expand your perspective, not just your itinerary.</strong>
            </p>
            <p className="about-body-text">
              We have built a strong reputation serving a wide range of travelers — from corporate clients
              to individuals, families, and honeymooners — all seeking authentic, memorable journeys.
            </p>
            <p className="about-body-text">
              India has something for everyone, and we make sure your journey truly reflects that.
              CITraveller is known for quality service, experienced staff, and consistent customer satisfaction.
            </p>
          </div>

          <div className="about-story-cards">
            {[
              { title: "Our Mission", text: "Make travel simple, efficient, and enjoyable. We don't sell trips — we design experiences." },
              { title: "Our Vision", text: "To be India's most trusted travel partner, connecting people to the world's most meaningful destinations." },
              { title: "Our Promise", text: "Every itinerary is tried, tested, and fully customizable to your needs, timeline, and budget." },
            ].map(({ title, text }) => (
              <div key={title} className="about-mvp-card">
                <div className="about-mvp-dot" />
                <h3 className="about-card-title">{title}</h3>
                <p className="about-card-text">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <style>{`
          .about-story-section {
            padding: clamp(48px, 8vw, 96px) 0;
          }
          .about-story-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: clamp(28px, 5vw, 64px);
            align-items: center;
          }
          .about-story-left .ds-heading {
            margin-bottom: 16px;
          }
          .about-body-text {
            color: var(--color-text-light);
            font-size: 15px;
            line-height: 1.8;
            margin: 0 0 14px;
          }
          .about-story-cards {
            display: grid;
            gap: 14px;
          }
          .about-mvp-card {
            padding: 22px;
            border-radius: 14px;
            border: 1px solid var(--color-border-light);
            background: #fafafa;
            box-shadow: 0 2px 10px rgba(0,0,0,0.04);
          }
          .about-mvp-dot {
            width: 8px; height: 8px;
            border-radius: 50%;
            background: linear-gradient(135deg, #FFD700, #FFA500);
            margin-bottom: 10px;
          }
          .about-card-title {
            margin: 0 0 7px;
            font-size: 16px;
            font-weight: 700;
            color: var(--color-text-dark);
          }
          .about-card-text {
            margin: 0;
            font-size: 13.5px;
            color: var(--color-text-light);
            line-height: 1.7;
          }

          @media (max-width: 640px) {
            .about-story-section {
              padding: 36px 0;
            }
          }
        `}</style>
      </Section>

      {/* ── SERVICES ── */}
      <Section variant="light" className="about-services-section">
        <div style={{ textAlign: "center", marginBottom: "clamp(32px, 5vw, 56px)" }}>
          <SectionLabel>What We Offer</SectionLabel>
          <Heading
            align="center"
            title="Your Complete Travel Partner"
            subtitle="We handle every detail of your journey — from accommodations to visas — so you can travel worry-free."
          />
        </div>

        <div className="about-services-grid">
          {services.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="about-service-card">
              <div className="about-service-icon">
                <Icon size={22} color="#92400e" />
              </div>
              <h3 className="about-card-title">{title}</h3>
              <p className="about-card-text">{desc}</p>
            </div>
          ))}
        </div>

        <style>{`
          .about-services-section {
            padding: clamp(48px, 8vw, 96px) 0;
          }
          .about-services-section .ds-heading {
            margin-bottom: 0;
          }
          .about-services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 18px;
          }
          .about-service-card {
            padding: 26px 22px;
            border-radius: 14px;
            background: #fff;
            border: 1px solid var(--color-border-light);
            box-shadow: 0 4px 18px rgba(0,0,0,0.04);
            transition: transform 0.22s ease, box-shadow 0.22s ease;
          }
          .about-service-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 28px rgba(0,0,0,0.09);
          }
          .about-service-icon {
            width: 48px; height: 48px;
            border-radius: 12px;
            background: linear-gradient(135deg, #FFF3B0, #FFD700);
            display: flex; align-items: center; justify-content: center;
            margin-bottom: 16px;
          }
        `}</style>
      </Section>

      {/* ── WHY CHOOSE US ── */}
      <Section variant="white" className="about-why-section">
        <div style={{ textAlign: "center", marginBottom: "clamp(32px, 5vw, 56px)" }}>
          <SectionLabel>Why CITraveller</SectionLabel>
          <Heading
            align="center"
            title="Trusted by Thousands Across India"
            subtitle="Expertise, care, and technology — delivering travel experiences that consistently exceed expectations."
          />
        </div>

        <div className="about-why-grid">
          {whyUs.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="about-why-card">
              <div className="about-why-icon">
                <Icon size={20} color="#0f172a" />
              </div>
              <h3 className="about-card-title">{title}</h3>
              <p className="about-card-text">{desc}</p>
            </div>
          ))}
        </div>

        <style>{`
          .about-why-section {
            padding: clamp(48px, 8vw, 96px) 0;
          }
          .about-why-section .ds-heading {
            margin-bottom: 0;
          }
          .about-why-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 16px;
          }
          .about-why-card {
            padding: 22px;
            border-radius: 12px;
            border: 1px solid var(--color-border-light);
            background: linear-gradient(135deg, #fff 0%, #fffbeb 100%);
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .about-why-icon {
            width: 44px; height: 44px;
            border-radius: 11px;
            background: linear-gradient(135deg, #FFD700, #FFA500);
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0;
          }
        `}</style>
      </Section>

      {/* ── CTA ── */}
      <section className="about-cta">
        <div className="about-cta-inner">
          <h2 className="about-cta-h2">
            Ready to Explore{" "}
            <span className="about-gradient-text">India & Beyond?</span>
          </h2>
          <p className="about-cta-sub">
            Speak with our travel experts and get a personalized itinerary crafted just for you.
            Available 24×7, anywhere in the world.
          </p>
          <div className="about-cta-actions">
            <Button variant="primary" as={Link} to="/contact" style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              Start Your Journey Today <ArrowRight size={17} />
            </Button>
            <Button variant="ghost" as="a" href="tel:+917030306620">
              Call Us Now
            </Button>
          </div>
        </div>

        <style>{`
          .about-cta {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: #fff;
            padding: clamp(56px, 8vw, 96px) 16px;
            text-align: center;
          }
          .about-cta-inner {
            max-width: 620px;
            margin: 0 auto;
          }
          .about-cta-h2 {
            margin: 0 0 18px;
            font-size: clamp(28px, 4vw, 42px);
            font-weight: 800;
            line-height: 1.2;
            color: #fff;
          }
          .about-cta-sub {
            margin: 0 auto 32px;
            max-width: 480px;
            font-size: 16px;
            color: rgba(255,255,255,0.7);
            line-height: 1.75;
          }
          .about-cta-actions {
            display: flex;
            gap: 12px;
            justify-content: center;
            flex-wrap: wrap;
          }
        `}</style>
      </section>

    </div>
  );
}