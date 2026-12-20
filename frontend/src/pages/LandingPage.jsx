import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { CheckCircle2, Calendar, MapPin, ShieldCheck, MessageCircle, ChevronDown } from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { packageService } from "../services/packageService";
import { inquiryService } from "../services/inquiryService";
import { uploadUrl } from "../utils/imageUrl";
import { normalizeDisplayCopy } from "../constants/brand";
import { getAttributionPayload } from "../utils/utm";
import { buildWhatsAppUrl, trackContact, trackLead, trackViewContent } from "../utils/tracking";

function formatPrice(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

function getDiscountedPrice(price, discount) {
  const base = Number(price || 0);
  const pct = Number(discount || 0);
  return pct > 0 ? Math.round(base * (1 - pct / 100)) : base;
}

function safeList(val) {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return val.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function safeItinerary(val) {
  const arr = safeList(val);
  return arr.slice(0, 5).map((item, idx) => {
    if (typeof item === "string") return { day: idx + 1, title: item, details: "" };
    return {
      day: item.day || idx + 1,
      title: normalizeDisplayCopy(item.title || `Day ${idx + 1}`),
      details: normalizeDisplayCopy(item.description || item.details || ""),
    };
  });
}

export default function LandingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [travelMonth, setTravelMonth] = useState("");
  const [websiteHp, setWebsiteHp] = useState(""); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    packageService
      .getById(slug)
      .then((data) => {
        setPkg(data);
        if (data) {
          const finalPrice = getDiscountedPrice(data.price, data.discount);
          trackViewContent({
            id: data.slug || data.id,
            name: data.title,
            value: finalPrice,
          });
        }
      })
      .catch(() => setPkg(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const title = pkg ? normalizeDisplayCopy(pkg.title) : "Customized Holiday Package";
  const destination = pkg ? normalizeDisplayCopy(pkg.destination || "") : "";
  const finalPrice = pkg ? getDiscountedPrice(pkg.price, pkg.discount) : 0;
  const highlights = pkg ? safeList(pkg.inclusions).map(normalizeDisplayCopy).slice(0, 5) : [];
  const shortItinerary = pkg ? safeItinerary(pkg.itinerary) : [];
  const faqs = pkg && Array.isArray(pkg.faqs) && pkg.faqs.length
    ? pkg.faqs
    : [
        {
          question: "Can this itinerary be customized to my travel dates and budget?",
          answer: "Yes. Every CITraveller trip can be tailored by hotel category, pacing, and departures from your preferred Indian city.",
        },
        {
          question: "What is included in the quoted price?",
          answer: "Your travel specialist will send an itemized quote covering stays, transfers, sightseeing, and any flight/visa add-ons you request.",
        },
        {
          question: "How quickly will I receive my quote?",
          answer: "Our team responds on WhatsApp or phone with a custom day-by-day proposal, usually within 2 business hours.",
        },
      ];

  const waHref = buildWhatsAppUrl({ packageName: title });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (websiteHp) return; // Bot caught by honeypot
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    if (!name.trim() || cleanPhone.length < 10) {
      setError("Please enter your name and a valid 10-digit WhatsApp/phone number.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const attr = getAttributionPayload();
      const message = [
        `Ad Landing Page: /lp/${slug}`,
        travelMonth ? `Preferred Travel Month: ${travelMonth}` : "",
        attr.summary,
      ]
        .filter(Boolean)
        .join("\n");

      await inquiryService.create({
        name: name.trim(),
        phone: phone.trim(),
        email: "",
        destination: destination || title,
        travel_date: "",
        travellers: 2,
        message,
        package_id: pkg?.id || null,
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
        utm_content: attr.utm_content,
        utm_term: attr.utm_term,
        fbclid: attr.fbclid,
        gclid: attr.gclid,
      });

      trackLead({
        contentName: title,
        value: finalPrice,
        leadSource: `lp:${slug}`,
        phone: phone.trim(),
        name: name.trim(),
      });

      navigate(`/thank-you?package=${encodeURIComponent(title)}`);
    } catch {
      setError("Could not submit right now. Please tap WhatsApp below for an instant reply.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", paddingBottom: "88px" }}>
      <SeoHead
        title={`${title} — Exclusive Quote | CITraveller`}
        description={`Get a customized ${title} itinerary and quote from CITraveller. Transparent pricing, vetted stays, and dedicated WhatsApp support.`}
        canonical={`/package/${pkg?.slug || slug}`}
        robots="noindex, follow"
        ogImage={pkg?.image ? uploadUrl(pkg.image) : "/og-hero.jpg"}
        ogImageAlt={`${title} — CITraveller`}
      />

      {/* Hero + Inline 3-field Lead Form */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          color: "#ffffff",
          padding: "96px 5% 48px",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "32px",
            alignItems: "center",
          }}
        >
          <div>
            {destination ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "rgba(251, 191, 36, 0.16)",
                  color: "#fbbf24",
                  padding: "6px 12px",
                  borderRadius: "999px",
                  fontSize: "13px",
                  fontWeight: 700,
                  marginBottom: "14px",
                }}
              >
                <MapPin size={14} /> {destination}
              </span>
            ) : null}
            <h1 style={{ fontSize: "clamp(28px, 4vw, 44px)", lineHeight: 1.12, margin: "0 0 14px", color: "#fff" }}>
              {loading ? "Loading trip details..." : title}
            </h1>
            {pkg ? (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "12px", marginBottom: "18px" }}>
                <strong style={{ fontSize: "32px", color: "#fbbf24" }}>{formatPrice(finalPrice)}</strong>
                <span style={{ color: "#cbd5e1", fontSize: "14px" }}>per person • {pkg.days}D / {pkg.nights}N</span>
              </div>
            ) : null}
            {highlights.length > 0 ? (
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "10px" }}>
                {highlights.map((item, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: "#e2e8f0", fontSize: "15px" }}>
                    <CheckCircle2 size={18} color="#22c55e" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <form
            id="lp-lead-form"
            onSubmit={handleSubmit}
            style={{
              background: "#ffffff",
              color: "#0f172a",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
              display: "grid",
              gap: "12px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "20px", color: "#0f172a" }}>Get Your Free Custom Quote</h2>
            <p style={{ margin: "0 0 4px", fontSize: "13.5px", color: "#475569" }}>
              Share 3 quick details — we’ll send a tailored itinerary on WhatsApp.
            </p>

            {/* Honeypot hidden from humans */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }}
              aria-hidden="true"
            />

            <label style={{ display: "grid", gap: "4px", fontSize: "13px", fontWeight: 600 }}>
              Full Name *
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                style={{ minHeight: "46px", padding: "0 12px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }}
              />
            </label>

            <label style={{ display: "grid", gap: "4px", fontSize: "13px", fontWeight: 600 }}>
              WhatsApp / Phone Number *
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                style={{ minHeight: "46px", padding: "0 12px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }}
              />
            </label>

            <label style={{ display: "grid", gap: "4px", fontSize: "13px", fontWeight: 600 }}>
              Preferred Travel Month (optional)
              <input
                type="month"
                value={travelMonth}
                onChange={(e) => setTravelMonth(e.target.value)}
                style={{ minHeight: "46px", padding: "0 12px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }}
              />
            </label>

            {error ? <p style={{ margin: 0, color: "#dc2626", fontSize: "13px" }}>{error}</p> : null}

            <button
              type="submit"
              disabled={submitting}
              style={{
                minHeight: "48px",
                border: "none",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #FFD700, #FFA500)",
                color: "#0f172a",
                fontWeight: 800,
                fontSize: "15px",
                cursor: "pointer",
              }}
            >
              {submitting ? "Sending..." : "Get Custom Quote"}
            </button>
          </form>
        </div>
      </section>

      {/* Short Itinerary */}
      {shortItinerary.length > 0 ? (
        <section style={{ maxWidth: "960px", margin: "36px auto 0", padding: "0 5%" }}>
          <h2 style={{ fontSize: "24px", marginBottom: "16px", color: "#0f172a" }}>Trip Snapshot</h2>
          <div style={{ display: "grid", gap: "12px" }}>
            {shortItinerary.map((d) => (
              <div key={d.day} style={{ background: "#fff", borderRadius: "12px", padding: "16px", border: "1px solid #e2e8f0" }}>
                <strong style={{ color: "#0f172a", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Calendar size={16} color="#f59e0b" /> Day {d.day}: {d.title}
                </strong>
                {d.details ? <p style={{ margin: "6px 0 0", color: "#475569", fontSize: "14px" }}>{d.details}</p> : null}
              </div>
            ))}
          </div>
          {pkg?.slug ? (
            <p style={{ marginTop: "14px" }}>
              <Link to={`/package/${pkg.slug}`} style={{ color: "#0f172a", fontWeight: 700, textDecoration: "underline" }}>
                View full day-by-day itinerary & inclusions →
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Trust Strip */}
      <section style={{ maxWidth: "960px", margin: "32px auto 0", padding: "0 5%" }}>
        <div
          style={{
            background: "#0f172a",
            color: "#f8fafc",
            borderRadius: "14px",
            padding: "20px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <ShieldCheck size={22} color="#fbbf24" />
            <span>100% Customizable Private &amp; Group Trips</span>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <ShieldCheck size={22} color="#fbbf24" />
            <span>Transparent Itemized Quotes — Zero Hidden Fees</span>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <ShieldCheck size={22} color="#fbbf24" />
            <span>Dedicated WhatsApp Trip Specialist</span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ maxWidth: "960px", margin: "32px auto 0", padding: "0 5%" }}>
        <h2 style={{ fontSize: "24px", marginBottom: "14px", color: "#0f172a" }}>Frequently Asked Questions</h2>
        <div style={{ display: "grid", gap: "10px" }}>
          {faqs.map((faq, idx) => (
            <div key={idx} style={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                aria-expanded={openFaq === idx}
                style={{
                  width: "100%",
                  minHeight: "48px",
                  padding: "14px 16px",
                  background: "transparent",
                  border: "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontWeight: 700,
                  color: "#0f172a",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <span>{faq.question}</span>
                <ChevronDown size={18} style={{ transform: openFaq === idx ? "rotate(180deg)" : "none", transition: "0.2s" }} />
              </button>
              {openFaq === idx ? (
                <div style={{ padding: "0 16px 14px", color: "#475569", fontSize: "14.5px", lineHeight: 1.6 }}>
                  {faq.answer}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Bottom WhatsApp + Enquire Bar */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 900,
          background: "#0f172a",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          padding: "10px 16px calc(10px + env(safe-area-inset-bottom, 0px))",
          display: "flex",
          justifyContent: "center",
          gap: "10px",
        }}
      >
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackContact({ channel: "whatsapp", contentName: title })}
          style={{
            minHeight: "48px",
            flex: "1 1 160px",
            maxWidth: "240px",
            borderRadius: "10px",
            background: "#25d366",
            color: "#ffffff",
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            textDecoration: "none",
          }}
        >
          <MessageCircle size={18} /> WhatsApp Now
        </a>
        <a
          href="#lp-lead-form"
          style={{
            minHeight: "48px",
            flex: "1 1 160px",
            maxWidth: "240px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #FFD700, #FFA500)",
            color: "#0f172a",
            fontWeight: 800,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
          }}
        >
          Enquire Free
        </a>
      </div>
    </div>
  );
}
