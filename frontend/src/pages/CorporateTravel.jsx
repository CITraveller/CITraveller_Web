import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Users,
  User,
  Mail,
  Briefcase,
  Trophy,
  Mic,
  Palmtree,
  Laptop,
  Handshake,
  Target,
  Building2,
  MapPin,
  BedDouble,
  Car,
  Plane,
  Utensils,
  ShieldCheck,
  Phone,
  Headphones,
  Compass,
  Globe2,
  Wallet,
  RefreshCw,
  Mountain,
  Waves,
  PartyPopper,
  Landmark,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MessageCircle,
  FileText,
} from "lucide-react";
import { inquiryService } from "../services/inquiryService";
import { uploadUrl } from "../utils/imageUrl";
import Button from "../components/ui/Button";
import { useDomesticDestinations } from "../hooks/useDomesticDestinations";
import { useInternationalDestinations } from "../hooks/useInternationalDestinations";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";

// ---------------------------------------------------------------------------
// Content data — lifted straight from the corporate-travel copy doc.
// Icons are lucide-react components (single-color line icons).
// ---------------------------------------------------------------------------

const SOLUTIONS = [
  {
    icon: Users,
    title: "Team Outings",
    text: "Customised outings combining stays, transportation, sightseeing, activities and entertainment built around your team's preferences.",
  },
  {
    icon: Briefcase,
    title: "Corporate Trips",
    text: "End-to-end coordination — transportation, accommodation, meals, activities and on-ground assistance — for domestic or international trips.",
  },
  {
    icon: Trophy,
    title: "Incentive Tours",
    text: "Customised domestic and international incentive tours that combine relaxation, exploration and premium experiences.",
  },
  {
    icon: Mic,
    title: "Meetings & Conferences",
    text: "Venue and hotel coordination, transfers, meals and sightseeing for destination meetings, leadership conferences and annual events.",
  },
  {
    icon: Palmtree,
    title: "Corporate Retreats",
    text: "Customised retreats that balance productive sessions with relaxation and memorable destination experiences.",
  },
  {
    icon: Laptop,
    title: "Workations",
    text: "Accommodation, transportation, meals and local experiences arranged for teams that want to work, collaborate and unwind together.",
  },
];

const MICE = [
  { icon: Handshake, title: "Meetings", text: "Focus, collaborate and achieve more." },
  { icon: Target, title: "Incentives", text: "Reward, recognise and motivate." },
  { icon: Mic, title: "Conferences", text: "Simplify travel for conferences & seminars." },
  { icon: Building2, title: "Events & Exhibitions", text: "Complete travel support for corporate events." },
];

const INCLUSIONS = [
  { icon: MapPin, title: "Customised Itineraries", text: "Designed around your objectives, group size, destination, duration and budget." },
  { icon: BedDouble, title: "Group Accommodation", text: "From comfortable hotels to premium and luxury properties suited to your team." },
  { icon: Car, title: "Transportation", text: "Airport transfers, railway transfers, private vehicles, coaches and local transport." },
  { icon: ShieldCheck, title: "Group Travel Insurance", text: "We help secure your corporate group with comprehensive travel insurance." },
  { icon: Plane, title: "Flights & Travel Coordination", text: "Simplified planning and movement coordination across cities or countries." },
  { icon: Utensils, title: "Meals & Experiences", text: "Planned meals, group dinners and destination experiences worked into the itinerary." },
  { icon: Users, title: "Team-Building Activities", text: "Carefully selected activities that encourage interaction and stronger connections." },
  { icon: ShieldCheck, title: "Visa Assistance", text: "Guidance on applicable visa documentation for international corporate travel." },
  { icon: Phone, title: "Dedicated Trip Assistance", text: "Our team stays available from the planning stage through the actual journey." },
];

const WHY_CHOOSE = [
  { icon: Headphones, title: "One Point of Contact", text: "All your travel needs managed by a single, dedicated team." },
  { icon: Compass, title: "Tailor-Made Planning", text: "Custom itineraries designed around your goals." },
  { icon: Globe2, title: "Domestic & International", text: "Explore destinations across India and the world." },
  { icon: Wallet, title: "Flexible Budget Planning", text: "Options for every budget, from value trips to premium experiences." },
  { icon: RefreshCw, title: "End-to-End Coordination", text: "From planning to on-ground support, we've got you covered." },
  { icon: ShieldCheck, title: "Support When You Need It", text: "We're there for you throughout your journey." },
];

const EXPERIENCES = [
  { icon: Mountain, title: "Adventure", text: "Add thrill and excitement with adventure activities and outdoor challenges.", image: "/images/corporate/Adventure.jpg" },
  { icon: Waves, title: "Relaxation", text: "Unwind at beautiful resorts, beaches and serene destinations.", image: "/images/corporate/Relaxation.jpg" },
  { icon: Users, title: "Team Building", text: "Strengthen relationships with engaging team building activities.", image: "/images/corporate/TeamBuilding.jpg" },
  { icon: PartyPopper, title: "Celebration", text: "Celebrate achievements and milestones with unforgettable trips.", image: "/images/corporate/Celebration.jpg" },
  { icon: Landmark, title: "Culture & Exploration", text: "Discover new cultures, cuisines and unforgettable local experiences.", image: "/images/corporate/Culture.jpg" },
];

const STEPS = [
  { n: "01", icon: MessageCircle, title: "Tell Us Your Requirements", text: "Share your group size, dates, destination ideas, budget and purpose of travel." },
  { n: "02", icon: FileText, title: "Get a Custom Travel Plan", text: "We create a customised itinerary and quotation just for you." },
  { n: "03", icon: Handshake, title: "Refine & Confirm", text: "We work with you to finalise every detail of your trip." },
  { n: "04", icon: Plane, title: "Travel With Confidence", text: "Your team enjoys the journey while we take care of the rest." },
];

const FAQS = [
  {
    q: "What types of corporate travel does CITraveller organise?",
    a: "CITraveller can help plan team outings, corporate retreats, incentive tours, workations, meetings, conferences, events, and customised domestic and international corporate trips.",
  },
  {
    q: "Can you customise a corporate trip according to our budget?",
    a: "Yes. Corporate itineraries can be designed according to your group size, destination, duration, accommodation preferences, activities, and available budget.",
  },
  {
    q: "Do you organise international corporate trips?",
    a: "Yes. We can help plan customised international corporate travel, including accommodation, transportation, sightseeing, experiences, and applicable travel assistance.",
  },
  {
    q: "Can you handle large corporate groups?",
    a: "Group travel requirements can be planned according to the size and complexity of the trip. Share your approximate number of travellers with our team so we can recommend the appropriate travel arrangements.",
  },
  {
    q: "Do you provide team-building activities?",
    a: "Team-building and group activities can be incorporated into the itinerary based on the destination and your organisation's objectives.",
  },
  {
    q: "How do we get a corporate travel quotation?",
    a: "Share your travel dates, departure city, approximate group size, preferred destination, trip duration, and estimated budget. Our team can then prepare a customised travel proposal based on your requirements.",
  },
];

const FEATURED_NAMES = ["Kerala", "Himachal", "Goa", "Bali", "Thailand", "Singapore", "Vietnam", "Sri Lanka"];

function openQuoteModal() {
  window.dispatchEvent(new Event("openQuoteModal"));
}

function pickFeatured(list, names) {
  return names
    .map((name) => list.find((d) => d.name?.toLowerCase().includes(name.toLowerCase())))
    .filter(Boolean);
}

function scrollTrack(ref, dir) {
  if (!ref.current) return;
  ref.current.scrollBy({ left: ref.current.clientWidth * 0.8 * dir, behavior: "smooth" });
}

function DestinationCard({ dest }) {
  const image = dest.image || uploadUrl(dest.image_url) || null;
  const slug = dest.slug || dest.id;
  return (
    <Link to={`/destinations/${slug}`} className="corp-dest-card">
      {image ? (
        <img src={image} alt={dest.name} />
      ) : (
        <div
          aria-hidden="true"
          className="corp-dest-fallback"
          style={{ background: "linear-gradient(135deg, #1A1A1A 0%, #000000 100%)" }}
        />
      )}
      <span className="corp-dest-name">{dest.name}</span>
    </Link>
  );
}

function CorporateEnquiryForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", tripType: "", company: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setError("Name and contact number are required.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const message = [
        "Captured from Corporate Travel Page",
        form.tripType ? `Type of Trip: ${form.tripType}` : "",
        form.company ? `Company: ${form.company}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      await inquiryService.create({
        name: form.name,
        phone: form.phone,
        email: form.email,
        destination: form.tripType,
        travellers: 1,
        message,
      });

      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: "Corporate Travel",
          content_category: "Corporate Travel",
          lead_source: "Corporate Travel Page",
        });
      }
      setSubmitted(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="inquiry-success">
        <div className="inquiry-success-mark">✓</div>
        <h3>We have your inquiry</h3>
        <p>
          A travel expert will call you within <strong>2 hours</strong>. You can also
          WhatsApp us anytime at <a href="https://wa.me/917030306620">+91 70303 06620</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="inquiry-form inquiry-form-pill">
      <div className="form-grid form-grid-single">
        <label className="form-field">
          <div className="form-input-icon">
            <User size={17} className="field-icon" />
            <input name="name" value={form.name} onChange={handleChange} placeholder="Your Name*" required />
          </div>
        </label>

        <label className="form-field">
          <div className="form-input-icon">
            <Mail size={17} className="field-icon" />
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email Address"
            />
          </div>
        </label>

        <label className="form-field">
          <div className="form-input-icon">
            <Phone size={17} className="field-icon" />
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Contact Number*"
              required
            />
          </div>
        </label>

        <label className="form-field">
          <div className="form-input-icon">
            <Building2 size={17} className="field-icon" />
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Company Name"
            />
          </div>
        </label>

        <label className="form-field">
          <div className="form-input-icon form-input-select">
            <MapPin size={17} className="field-icon" />
            <select name="tripType" value={form.tripType} onChange={handleChange}>
              <option value="">Type of Trip</option>
              <option value="Domestic">Domestic</option>
              <option value="International">International</option>
            </select>
            <ChevronDown size={16} className="field-chevron" />
          </div>
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <Button type="submit" fullWidth disabled={submitting} className="plan-trip-submit">
        {submitting ? "Sending..." : (
          <>
            Submit Enquiry <Send size={16} />
          </>
        )}
      </Button>

      <p className="form-disclaimer">
        <span className="form-disclaimer-lock">🔒</span> Your information is private. We never spam or share your details.
      </p>
    </form>
  );
}

function CorporateTravel() {
  const destTrackRef = useRef(null);
  const { data: domesticData, loading: domesticLoading } = useDomesticDestinations();
  const { data: intlData, loading: intlLoading } = useInternationalDestinations();
  const domestic = domesticData?.data || [];
  const international = intlData?.data || [];
  const destinationsLoading = domesticLoading || intlLoading;
  const featured = !destinationsLoading ? pickFeatured([...domestic, ...international], FEATURED_NAMES) : [];

  return (
    <div className="corp-travel-page">
      <SeoHead
        title="Corporate Travel & MICE Solutions — Team Outings & Offsites"
        description="End-to-end corporate travel, MICE events, team outings, and incentive trips across India and abroad managed by CITraveller."
        path="/corporate-travel"
        imageAlt="CITraveller Corporate Travel and MICE Solutions"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Corporate Travel", path: "/corporate-travel" },
          ]),
        ]}
      />
      {/* ---------------- Hero ---------------- */}
      <section
        className="seo-hero seo-hero-compact"
        style={{
          backgroundImage: `linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.82) 0%,
            rgba(0, 0, 0, 0.68) 45%,
            rgba(0, 0, 0, 0.30) 100%
          ), url("/images/corporate/Head.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="seo-hero-overlay" aria-hidden="true" />
        <div className="seo-hero-content">
          <h1>
            Corporate Travel, <span style={{ color: "#FFAD00" }}>Reimagined</span>
          </h1>
          <p>
            Take your team beyond meetings, deadlines and boardrooms. We design corporate travel
            experiences around your organisation, your people, and your goals — from team outings
            and incentive trips to conferences, retreats, and workations.
          </p>
          <div className="seo-hero-actions">
            <button
              type="button"
              className="corp-btn"
              onClick={() =>
                document
                  .getElementById("corporate-enquiry")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              Plan Your Corporate Trip <Send size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ---------------- Intro strip ---------------- */}
      <section className="corp-intro">
        <div className="corp-intro-inner">
          <Users size={54} strokeWidth={1.2} className="corp-intro-icon" aria-hidden="true" />
          <div className="ds-heading ds-heading-center" style={{ maxWidth: 640, margin: 0 }}>
            <h2>Corporate Travel That Works for Your Business</h2>
            <p>
              CITraveller provides end-to-end corporate travel planning for businesses of all sizes.
              You tell us your objective, destination preferences, group size, dates and budget.
              <br />
              <strong className="corp-take-care">We take care of the rest.</strong>
            </p>
          </div>
          <Building2 size={54} strokeWidth={1.2} className="corp-intro-icon" aria-hidden="true" />
        </div>
      </section>

      <div className="seo-content">
        {/* ---------------- Solutions ---------------- */}
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>Our Corporate Travel Solutions</h2>
          </div>
          <div className="seo-highlight-grid-6">
            {SOLUTIONS.map((item) => (
              <article key={item.title} className="seo-highlight-card">
                <div className="seo-highlight-icon">
                  <item.icon size={24} strokeWidth={1.8} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>

              </article>
            ))}
          </div>
        </section>

        {/* ---------------- MICE ---------------- */}
        <section className="seo-section">
          <div className="corp-mice-band">
            <h2>MICE Travel Solutions</h2>
            <p className="corp-mice-subtitle">
              Meetings. Incentives. Conferences. Events.
            </p>
            <p className="corp-mice-lead">
              We help organisations plan and coordinate business-focused group travel across India
              and international destinations.
            </p>
            <div className="corp-mice-grid-icons">
              {MICE.map((item) => (
                <div className="corp-mice-item" key={item.title}>
                  <div className="corp-mice-icon">
                    <item.icon size={20} strokeWidth={1.8} />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Inclusions ---------------- */}
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>Everything Your Corporate Trip Needs</h2>
            <p>One travel partner. Complete coordination.</p>
          </div>
          <div className="seo-highlight-grid-6">
            {INCLUSIONS.map((item) => (
              <article key={item.title} className="seo-highlight-card">
                <div className="seo-highlight-icon">
                  <item.icon size={24} strokeWidth={1.8} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- Why choose us ---------------- */}
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>Why Choose CITraveller for Corporate Travel?</h2>
          </div>
          <div className="corp-flat-grid">
            {WHY_CHOOSE.map((item) => (
              <div className="corp-flat-item" key={item.title}>
                <div className="corp-flat-icon">
                  <item.icon size={24} strokeWidth={1.6} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Experiences ---------------- */}
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>Experiences Designed Around Your Team</h2>
          </div>
          <div className="corp-exp-grid">
            {EXPERIENCES.map((item) => (
              <div className="corp-exp-card" key={item.title}>
                <div className="corp-exp-tile">
                  <div
                    className="corp-exp-tile-inner"
                    style={{
                      backgroundImage: `url(${item.image})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }}
                    aria-hidden="true"
                  />
                  <div className="corp-exp-badge">
                    <item.icon size={17} strokeWidth={2} />
                  </div>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Process ---------------- */}
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>From Planning to Take-Off, We've Got Your Team Covered</h2>
          </div>
          <div className="corp-steps">
            {STEPS.map((step) => (
              <div className="corp-step" key={step.n}>
                <div className="corp-step-icon">
                  <step.icon size={20} strokeWidth={1.8} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Popular destinations ---------------- */}
        <section className="seo-section">
          <div className="seo-packages-header">
            <div className="seo-section-head">
              <span className="corp-where-eyebrow">Where To Go</span>
              <h2>Popular Corporate Destinations</h2>
            </div>
            <div className="seo-scroll-arrows">
              <button
                type="button"
                className="seo-scroll-btn"
                onClick={() => scrollTrack(destTrackRef, -1)}
                aria-label="Scroll destinations left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="seo-scroll-btn"
                onClick={() => scrollTrack(destTrackRef, 1)}
                aria-label="Scroll destinations right"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          {destinationsLoading ? (
            <div className="seo-package-skeleton" style={{ borderRadius: 8 }} />
          ) : (
            <div ref={destTrackRef} className="seo-package-scroll-track seo-package-scrollable">
              {featured.map((dest) => (
                <DestinationCard key={dest.id || dest.slug} dest={dest} />
              ))}
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Link to="/domestic-destinations" className="corp-btn-ghost">
              Explore More Destinations <ChevronRight size={14} />
            </Link>
          </div>
        </section>
      </div>

      {/* ---------------- CTA + inline enquiry form ---------------- */}
      <section id="corporate-enquiry" className="corp-cta-band">
        <div className="seo-content corp-cta-inner">
          <div className="corp-cta-copy">
            <p className="seo-eyebrow" style={{ color: "var(--corp-accent)" }}>Ready to Plan?</p>
            <h2>Ready to Take Your Team Somewhere Amazing?</h2>
            <p>
              From a quick team outing to a large corporate retreat, tell us what you're planning
              and we'll help turn it into a seamless travel experience.
            </p>
            <p style={{ fontWeight: 700, marginTop: 18 }}>
              Your Team. Your Goals. Your Journey.
              <br />
              Planned by CITraveller.
            </p>
          </div>
          <div className="corp-cta-form-card">
            <h3>Let's Plan Your Corporate Trip</h3>
            <p>Share your details and we'll get in touch with you.</p>
            <CorporateEnquiryForm />
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <div className="seo-content">
        <section className="seo-section">
          <div className="seo-section-head">
            
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="seo-faq-list">
            {FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default CorporateTravel;
