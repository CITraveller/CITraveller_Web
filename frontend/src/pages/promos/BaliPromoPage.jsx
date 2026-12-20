import "./BaliPromoPage.css";
import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { inquiryService } from "../../services/inquiryService";
import { WHATSAPP_NUMBER } from "../../app/config";
import QuoteModal from "../../components/QuoteModal";
import InquiryForm from "../../components/InquiryForm";
import Button from "../../components/ui/Button";
import BaliPackageSection from "../../components/promos/BaliPackageSection";
import SeoHead from "../../seo/SeoHead";

// ── Hero images (uploaded by client) ──────────────────────────────────────────
import heroTreehouse from "../../assets/bali-treehouse-nusa-penida.jpg";
import heroTemple    from "../../assets/bali-lempuyang-temple.jpg";
import heroKelingking from "../../assets/bali-kelingking-beach.jpg";
import heroPuraDanu  from "../../assets/bali-pura-ulun-danu.jpg";

const HERO_SLIDES = [
  { src: heroTreehouse,  pos: "50% 40%", label: "Nusa Penida treehouse" },
  { src: heroTemple,     pos: "50% 35%", label: "Lempuyang Temple Gates" },
  { src: heroKelingking, pos: "50% 30%", label: "Kelingking Beach viewpoint" },
  { src: heroPuraDanu,   pos: "50% 55%", label: "Pura Ulun Danu Bratan" },
];

const BALI_DEST = "Bali";

const BALI_PKG_FILTERS = {
  featured: { destination: BALI_DEST, featured: "true" },
  family: { destination: BALI_DEST, category: "Family" },
  honeymoon: { destination: BALI_DEST, category: "Honeymoon" },
};
const WA_MSG         = encodeURIComponent("Hi CITraveller! I'm interested in a Bali tour package. Can you share details?");
const WA_HREF        = `https://wa.me/${WHATSAPP_NUMBER}?text=${WA_MSG}`;

// Month options for the lead form
const TRAVEL_MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December","Flexible",
];

const EXPERIENCES = [
  { icon: "🏖️", title: "Seminyak Beaches",    desc: "Sunset cocktails, boutique resorts, and the finest beach clubs in Bali." },
  { icon: "🌾", title: "Ubud Rice Terraces",   desc: "Tegallalang's iconic stepped paddy fields at golden hour — pure magic." },
  { icon: "🏝️", title: "Nusa Penida Island",   desc: "Kelingking cliff, Angel's Billabong, and the clearest blue waters." },
  { icon: "🛕", title: "Uluwatu Temple",        desc: "Clifftop sea temple with kecak fire dance at dusk over the Indian Ocean." },
  { icon: "🐬", title: "Island Snorkelling",    desc: "Vibrant reefs around Nusa Lembongan and Manta Point." },
  { icon: "🧘", title: "Ubud Wellness Retreat", desc: "Balinese spa, sound healing, and jungle yoga retreats." },
];

const WHY_ITEMS = [
  { icon: "✦", title: "100% Customized",       desc: "Every Bali trip built around your pace, interests, and budget — no fixed templates." },
  { icon: "💰", title: "Transparent Pricing",   desc: "Clear cost breakdown before you confirm. No hidden fees, no surprises." },
  { icon: "🛂", title: "Visa on Arrival Help",  desc: "We guide Indian passport holders through Bali's VoA — fast, paperwork free." },
  { icon: "📞", title: "24×7 On-trip Support",  desc: "Our team is reachable round the clock during your holiday." },
];

const FAQS = [
  {
    q: "How much does a 6-night Bali trip from India cost?",
    a: "A 6-night mid-range Bali trip from India starts at ₹35,000–₹55,000 per person including hotel, transfers, and guided sightseeing. Budget packages start from ₹24,999. Add approx. ₹12,000–₹18,000 for flights and ₹2,900 for Visa on Arrival (VoA).",
  },
  {
    q: "Do Indian passport holders need a visa for Bali?",
    a: "Indians can get a Visa on Arrival (VoA) at Ngurah Rai Airport, Bali. It costs USD 35 (~₹2,900), valid for 30 days, extendable once. You need a valid passport (6+ months), return ticket, and hotel booking. CITraveller provides a complete document checklist.",
  },
  {
    q: "What is the best time to visit Bali from India?",
    a: "May to September is the dry season — ideal for beaches, Nusa Penida, and outdoor activities. March–April and October are great shoulder months with fewer crowds and better prices. Bali is a year-round destination.",
  },
  {
    q: "Is Bali vegetarian-friendly for Indian tourists?",
    a: "Yes — especially in Ubud, Seminyak, and Canggu. Many eateries offer tempeh, tofu, and noodle dishes in vegetarian versions. Indian restaurants are available in Kuta and Seminyak. CITraveller pre-arranges vegetarian meals for all packages.",
  },
  {
    q: "How many days are ideal for a first Bali trip?",
    a: "5–6 days covers Ubud, Seminyak/Kuta, and a Nusa Penida day trip comfortably. For 7–9 days you can add Uluwatu, Canggu, or a full island stay. CITraveller can build an itinerary for any duration.",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya & Rahul S.",
    city: "Pune",
    trip: "6N Bali Romantic Escape",
    rating: 5,
    text: "The Ubud villa was stunning, transfers were seamless, and the Nusa Penida day trip was the highlight. CITraveller took care of every single detail — we just enjoyed the trip.",
  },
  {
    name: "Anand V.",
    city: "Mumbai",
    trip: "7N Bali Family Adventure",
    rating: 5,
    text: "Travelled with family of 4. The team arranged vegetarian meals at all restaurants — a huge relief. Kids loved the ATV ride in Ubud. Will absolutely book again.",
  },
  {
    name: "Neha K.",
    city: "Bangalore",
    trip: "6N Classic Bali Discovery",
    rating: 5,
    text: "First international trip and I was nervous. CITraveller made everything easy — visa checklist, local guide, everything. The 6-day itinerary was perfectly paced.",
  },
];

/* ── MINI-FORM (inline lead form in hero) ────────────────────────────────── */
function HeroLeadForm({ defaultDestination = "Bali" }) {
  const [form, setForm]       = useState({ name: "", phone: "", month: "", travellers: "2" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [err, setErr]               = useState("");

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) { setErr("Name and phone are required."); return; }
    setErr(""); setSubmitting(true);
    try {
      await inquiryService.create({
        name: form.name,
        phone: form.phone,
        destination: defaultDestination,
        travel_date: form.month,
        travellers: form.travellers,
        message: `Bali promo page lead. Travel month: ${form.month}`,
      });
      if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: "Bali Promo - Hero Form", content_category: "Tour Package" });
      setSubmitted(true);
    } catch {
      setErr("Could not submit. Please try WhatsApp below.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bali-hero-form bali-form-success">
        <div className="bali-success-check">✓</div>
        <p><strong>We've got your request!</strong><br/>A travel expert will call you within 2 hours.</p>
        <a href={WA_HREF} target="_blank" rel="noopener noreferrer" className="bali-wa-inline">
          <BaliWAIcon /> WhatsApp us now
        </a>
      </div>
    );
  }

  return (
    <form className="bali-hero-form" onSubmit={submit} noValidate>
      <div className="bali-form-row">
        <input name="name"      value={form.name}      onChange={handle} placeholder="Your name"        required className="bali-finput" />
        <input name="phone"     value={form.phone}     onChange={handle} placeholder="+91 mobile"       required className="bali-finput" type="tel" />
        <select name="month"    value={form.month}     onChange={handle} className="bali-finput">
          <option value="">Travel month</option>
          {TRAVEL_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select name="travellers" value={form.travellers} onChange={handle} className="bali-finput">
          {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} traveller{n > 1 ? "s" : ""}</option>)}
          <option value="15">10+ (Group)</option>
        </select>
      </div>
      {err && <p className="bali-form-err">{err}</p>}
      <Button type="submit" fullWidth disabled={submitting} className="bali-form-cta">
        {submitting ? "Sending…" : "Get My Bali Quote →"}
      </Button>
      <p className="bali-form-note">🔒 Your details are private. No spam, ever.</p>
    </form>
  );
}

/* ── WhatsApp SVG icon ───────────────────────────────────────────────────── */
function BaliWAIcon() {
  return (
    <svg viewBox="0 0 32 32" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.737 5.476 2.027 7.782L0 32l8.469-2.001A15.93 15.93 0 0016 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.267 13.267 0 01-6.747-1.841l-.484-.287-5.027 1.188 1.213-4.893-.315-.503A13.227 13.227 0 012.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.878c-.398-.199-2.355-1.162-2.72-1.295-.365-.133-.631-.199-.897.199-.266.398-1.029 1.295-1.261 1.561-.232.266-.465.299-.863.1-.398-.199-1.681-.619-3.203-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.698.199-.233.266-.399.398-.665.133-.266.066-.499-.033-.698-.1-.199-.897-2.162-1.229-2.96-.324-.777-.653-.672-.897-.684l-.765-.013c-.266 0-.698.1-1.063.499-.365.398-1.394 1.362-1.394 3.322s1.427 3.854 1.626 4.12c.199.266 2.808 4.287 6.803 6.013.951.411 1.693.656 2.271.839.954.304 1.823.261 2.509.158.765-.114 2.355-.962 2.688-1.892.333-.93.333-1.727.233-1.892-.099-.166-.365-.266-.763-.465z"/>
    </svg>
  );
}

/* ── FAQ ACCORDION ───────────────────────────────────────────────────────── */
function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`bali-faq-item${open ? " bali-faq-open" : ""}`}>
      <button className="bali-faq-q" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span>{q}</span>
        <span className="bali-faq-icon">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="bali-faq-a">{a}</div>}
    </div>
  );
}

/* ── STICKY MOBILE CTA ───────────────────────────────────────────────────── */
function StickyMobileCTA({ onQuote }) {
  return (
    <div className="bali-sticky-cta" role="complementary" aria-label="Quick booking bar">
      <div className="bali-sticky-price">
        <span className="bali-sticky-from">Bali from</span>
        <strong>₹29,999<span>/person</span></strong>
      </div>
      <div className="bali-sticky-btns">
        <a
          href={WA_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="bali-sticky-wa"
          aria-label="Chat on WhatsApp"
        >
          <BaliWAIcon />
        </a>
        <Button size="sm" onClick={onQuote}>Get Quote</Button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════════════════════ */
export default function BaliPromoPage() {
  const [activeSlide, setActiveSlide]   = useState(0);
  const [showQuote, setShowQuote]       = useState(false);
  const [quotePkg, setQuotePkg]         = useState(null);
  const timerRef = useRef(null);

  /* hero slider */
  useEffect(() => {
    timerRef.current = setInterval(() => setActiveSlide(c => (c + 1) % HERO_SLIDES.length), 4800);
    return () => clearInterval(timerRef.current);
  }, []);

  const openQuote = useCallback((pkg = null) => { setQuotePkg(pkg); setShowQuote(true); }, []);
  const closeQuote = useCallback(() => { setShowQuote(false); setQuotePkg(null); }, []);

  /* Reserve space for sticky mobile bar + pad site footer (footer renders outside this page) */
  useEffect(() => {
    document.documentElement.classList.add("bali-promo-page-active");
    return () => document.documentElement.classList.remove("bali-promo-page-active");
  }, []);

  return (
    <div className="bali-promo-page">
      <SeoHead
        title="Best Bali Tour Packages from India | CITraveller"
        description="Explore Bali with CITraveller! Bali tour packages starting at ₹29,999 — custom holidays covering Ubud, Seminyak, Nusa Penida, Uluwatu & more."
        path="/promos/bali-tour-packages"
        image={heroTreehouse}
        type="website"
      />

      {/* ── HERO ── */}
      <section className="bali-hero" aria-label="Bali Tour Packages Hero">
        {/* Slider images */}
        <div className="bali-hero-bg" aria-hidden="true">
          {HERO_SLIDES.map((slide, i) => (
            <img
              key={slide.label}
              src={slide.src}
              alt=""
              className={`bali-hero-img${i === activeSlide ? " bali-hero-img--active" : ""}`}
              style={{ objectPosition: slide.pos }}
              width="1920"
              height="1080"
              loading={i === 0 ? "eager" : "lazy"}
              fetchpriority={i === 0 ? "high" : undefined}
              decoding={i === 0 ? "sync" : "async"}
            />
          ))}
        </div>
        <div className="bali-hero-overlay" aria-hidden="true" />

        {/* Slide dots */}
        <div className="bali-hero-dots" aria-label="Change hero slide">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.label}
              type="button"
              className={i === activeSlide ? "is-active" : ""}
              onClick={() => { setActiveSlide(i); clearInterval(timerRef.current); }}
              aria-label={`Show ${slide.label}`}
              aria-pressed={i === activeSlide}
            />
          ))}
        </div>

        {/* Hero content — layout/buttons match homepage .hero-grid / .hero-actions */}
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="bali-hero-eyebrow">
              <span className="bali-hero-eyebrow-dot" />
              Limited-Time Offer · Up to 35% Off
            </div>
            <h1>
              <span className="bali-hero-h1-main">Bali Tour Packages</span>
              <span className="bali-hero-h1-price">Starting @ <strong>₹29,999*</strong></span>
            </h1>
            <p className="bali-hero-sub">
              Luxury villas, pristine beaches, island tours &amp; romantic getaways.
            </p>
            <div className="bali-hero-trust">
              <span>✓ 24×7 Support</span>
              <span>✓ Customized Trips</span>
              <span>✓ Best Price Deals</span>
              <span>✓ Trusted Experts</span>
            </div>
            <div className="hero-actions">
              <Button size="lg" onClick={() => openQuote()}>
                Plan My Bali Trip <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button
                as="a"
                href={WA_HREF}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
                size="lg"
              >
                WhatsApp Expert
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <div className="bali-trust-strip">
        <div className="container bali-trust-inner">
          <span>⭐ 4.8 Rated</span>
          <span>🛡️ Verified Hotels</span>
          <span>✈️ 5000+ Happy Travellers</span>
          <span>🔒 Secure Booking</span>
          <span>🎯 100% Customized</span>
        </div>
      </div>

      {/* ── WHY BALI ── */}
      <section className="bali-section bali-why-bali" aria-labelledby="why-bali-heading">
        <div className="container">
          <div className="bali-section-hd">
            <h2 id="why-bali-heading">Why Bali Should Be Your Next Holiday</h2>
            <p className="bali-section-sub">From ancient temples to turquoise waters — Bali has something for every traveller</p>
          </div>
          <div className="bali-exp-grid">
            {EXPERIENCES.map(exp => (
              <div className="bali-exp-card" key={exp.title}>
                <span className="bali-exp-icon">{exp.icon}</span>
                <h3>{exp.title}</h3>
                <p>{exp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="packages">
        <BaliPackageSection
          headingId="pkgs-heading"
          carouselId="bali-pkg-carousel-featured"
          title="Trending Bali Tour Packages"
          subtitle="Discover the latest Bali packages carefully curated for every kind of traveller. Explore holidays perfect for couples, families, and solo adventurers."
          filters={BALI_PKG_FILTERS.featured}
          onGetQuote={openQuote}
          hideWhenEmpty={false}
          showEmptyState
          onGetCustomQuote={() => openQuote()}
        />

        <BaliPackageSection
          headingId="bali-family-heading"
          carouselId="bali-pkg-carousel-family"
          title="Family Tour Packages"
          filters={BALI_PKG_FILTERS.family}
          onGetQuote={openQuote}
        />

        <BaliPackageSection
          headingId="bali-honeymoon-heading"
          carouselId="bali-pkg-carousel-honeymoon"
          title="Honeymoon Tour Packages"
          filters={BALI_PKG_FILTERS.honeymoon}
          onGetQuote={openQuote}
        />
      </div>

      {/* ── WHAT'S INCLUDED ── */}
      <section className="bali-section bali-incl-section" aria-labelledby="incl-heading">
        <div className="container">
          <div className="bali-section-hd">
            <h2 id="incl-heading">What's Included in Every Bali Package</h2>
          </div>
          <div className="bali-incl-grid">
            {[
              { icon: "🏨", title: "Hotel / Villa Stay",   desc: "Handpicked properties verified for quality, location, and value." },
              { icon: "🚗", title: "All Transfers",         desc: "Airport pickup/drop + intercity transfers throughout your trip." },
              { icon: "🍳", title: "Daily Breakfast",       desc: "Breakfast included at your hotel every morning." },
              { icon: "🏛️", title: "Guided Sightseeing",    desc: "English/Hindi-speaking local guides at all major attractions." },
              { icon: "🛂", title: "Visa on Arrival Help",  desc: "Document checklist and step-by-step VoA guidance for Indians." },
              { icon: "🎧", title: "24×7 Trip Support",     desc: "Our team is just a call away at any hour during your holiday." },
            ].map(item => (
              <div className="bali-incl-card" key={item.title}>
                <span className="bali-incl-icon">{item.icon}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY CITRAVELLER ── */}
      <section className="bali-section bali-why-us" aria-labelledby="why-us-heading">
        <div className="container">
          <div className="bali-section-hd">
            <h2 id="why-us-heading">Why Choose CITraveller for Bali?</h2>
          </div>
          <div className="bali-why-grid">
            {WHY_ITEMS.map(item => (
              <div className="bali-why-card" key={item.title}>
                <span className="bali-why-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="bali-section bali-testimonials" aria-labelledby="testi-heading">
        <div className="container">
          <div className="bali-section-hd">
            <h2 id="testi-heading">What Our Guests Say</h2>
          </div>
          <div className="bali-testi-grid">
            {TESTIMONIALS.map(t => (
              <div className="bali-testi-card" key={t.name}>
                <div className="bali-testi-stars">{"★".repeat(t.rating)}</div>
                <p className="bali-testi-text">"{t.text}"</p>
                <div className="bali-testi-author">
                  <div className="bali-testi-avatar">{t.name[0]}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.city} · {t.trip}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="bali-section bali-faq-section" aria-labelledby="faq-heading">
        <div className="container bali-faq-inner">
          <div className="bali-section-hd">
            <h2 id="faq-heading">Bali Travel FAQs for Indians</h2>
          </div>
          <div className="bali-faq-list">
            {FAQS.map(faq => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </div>
      </section>

      {/* ── STICKY MOBILE CTA ── */}
      <StickyMobileCTA onQuote={() => openQuote()} />

      {/* ── QUOTE MODAL ── */}
      <QuoteModal
        open={showQuote}
        title={quotePkg ? `Get Quote — ${quotePkg.title}` : "Plan Your Bali Trip"}
        subtitle="We'll call you within 2 hours with a custom quote"
        onClose={closeQuote}
      >
        <InquiryForm
          packageName={quotePkg?.title || "Bali Tour Package"}
          packageId={quotePkg?.id || null}
          destination="Bali"
          onClose={closeQuote}
        />
      </QuoteModal>
    </div>
  );
}
