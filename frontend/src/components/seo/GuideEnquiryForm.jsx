import { useState } from "react";
import {
  Calendar,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import { inquiryService } from "../../services/inquiryService";
import { getAttributionPayload } from "../../utils/utm";
import { buildWhatsAppUrl, trackContact, trackLead } from "../../utils/tracking";
import Button from "../ui/Button";

const BUDGET_OPTIONS = [
  "Flexible / Recommend Best Value",
  "Economy (3-Star Stays)",
  "Comfort (3–4 Star Resorts + Private Houseboat)",
  "Premium (4–5 Star Boutique & Luxury)",
];

/**
 * Reusable itinerary-specific enquiry form for travel guides.
 * Captures: Name, Phone, Travel Date, Adults, Children, Departure City, Budget Range, Special Requirements.
 * Automatically attaches current guide URL + itinerary title + UTM attribution into inquiryService.
 */
export default function GuideEnquiryForm({ guideTitle, destination, guideSlug }) {
  const todayIso = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    name: "",
    phone: "",
    travel_date: "",
    adults: 2,
    children: 0,
    departure_city: "",
    budget_range: BUDGET_OPTIONS[0],
    requirements: "",
    website: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const adjust = (field, delta, min, max) => {
    setForm((prev) => ({
      ...prev,
      [field]: Math.max(min, Math.min(max, Number(prev[field]) + delta)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || submitted) return;
    if (form.website) return;

    const cleanPhone = form.phone.replace(/[^\d+]/g, "");
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Please enter your full name.";
    if (cleanPhone.length < 10) nextErrors.phone = "Enter a valid 10-digit phone or WhatsApp number.";
    if (form.travel_date && form.travel_date < todayIso) {
      nextErrors.travel_date = "Please choose today or a future travel date.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setError("");
    setSubmitting(true);

    try {
      const attr = getAttributionPayload();
      const pageUrl =
        typeof window !== "undefined"
          ? window.location.href
          : `https://www.citraveller.com/guides/${guideSlug || ""}`;

      const details = [
        `Guide: ${guideTitle}`,
        `Guide URL: ${pageUrl}`,
        `Adults: ${form.adults}, Children: ${form.children}`,
        form.departure_city.trim() ? `Departure City: ${form.departure_city.trim()}` : "",
        `Budget Preference: ${form.budget_range}`,
        form.requirements.trim() ? `Special Requirements: ${form.requirements.trim()}` : "",
        attr.summary,
      ]
        .filter(Boolean)
        .join("\n");

      await inquiryService.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: "",
        destination: destination || guideTitle,
        travel_date: form.travel_date,
        travellers: Math.max(1, Number(form.adults) + Number(form.children)),
        message: details,
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
        utm_content: attr.utm_content,
        utm_term: attr.utm_term,
        fbclid: attr.fbclid,
        gclid: attr.gclid,
      });

      trackLead({
        contentName: guideTitle,
        leadSource: `Travel Guide - ${guideSlug || destination}`,
        phone: form.phone.trim(),
        name: form.name.trim(),
      });

      setSubmitted(true);
    } catch {
      setError("Could not submit your enquiry right now. Please try again or message us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waHref = buildWhatsAppUrl({
      packageName: guideTitle,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
    });
    return (
      <div className="inquiry-success" role="status" aria-live="polite">
        <div className="inquiry-success-mark">✓</div>
        <h3>Itinerary Enquiry Received</h3>
        <p>
          Thank you, <strong>{form.name}</strong>. Our {destination || "travel"} specialist will
          review your <strong>{guideTitle}</strong> preferences and contact you shortly.
        </p>
        <div className="inquiry-success-actions">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            onClick={() => trackContact({ channel: "guide_form_success_whatsapp", contentName: guideTitle })}
          >
            <MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pkg-quote-form pkg-quote-form--labeled" noValidate>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={handleChange}
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }}
        aria-hidden="true"
      />

      <div className="pkg-labeled-two-col">
        <div className={`pkg-labeled-field${fieldErrors.name ? " is-invalid" : ""}`}>
          <label htmlFor="ge-name">
            Full Name <span aria-hidden="true">*</span>
          </label>
          <div className="form-input-icon-wrap">
            <User size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="ge-name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Rohan Deshmukh"
              aria-invalid={Boolean(fieldErrors.name)}
              required
            />
          </div>
          {fieldErrors.name ? <span className="field-error-msg" role="alert">{fieldErrors.name}</span> : null}
        </div>

        <div className={`pkg-labeled-field${fieldErrors.phone ? " is-invalid" : ""}`}>
          <label htmlFor="ge-phone">
            Phone / WhatsApp <span aria-hidden="true">*</span>
          </label>
          <div className="form-input-icon-wrap">
            <Phone size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="ge-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(fieldErrors.phone)}
              required
            />
          </div>
          {fieldErrors.phone ? <span className="field-error-msg" role="alert">{fieldErrors.phone}</span> : null}
        </div>
      </div>

      <div className="pkg-labeled-two-col">
        <div className={`pkg-labeled-field${fieldErrors.travel_date ? " is-invalid" : ""}`}>
          <label htmlFor="ge-date">Preferred Travel Date</label>
          <div className="form-input-icon-wrap">
            <Calendar size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="ge-date"
              name="travel_date"
              type="date"
              min={todayIso}
              value={form.travel_date}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.travel_date)}
            />
          </div>
          {fieldErrors.travel_date ? (
            <span className="field-error-msg" role="alert">{fieldErrors.travel_date}</span>
          ) : null}
        </div>

        <div className="pkg-labeled-field">
          <label htmlFor="ge-city">Departure City</label>
          <div className="form-input-icon-wrap">
            <MapPin size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="ge-city"
              name="departure_city"
              type="text"
              value={form.departure_city}
              onChange={handleChange}
              placeholder="e.g. Mumbai, Pune, Delhi, Bangalore"
            />
          </div>
        </div>
      </div>

      <div className="pkg-labeled-two-col">
        <div className="pkg-labeled-field">
          <label id="ge-adults-label">Adults</label>
          <div className="stepper-control" role="group" aria-labelledby="ge-adults-label">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjust("adults", -1, 1, 12)}
              disabled={form.adults <= 1}
              aria-label="Decrease adults"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="stepper-value" aria-live="polite">
              {form.adults} {form.adults === 1 ? "Adult" : "Adults"}
            </span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjust("adults", 1, 1, 12)}
              disabled={form.adults >= 12}
              aria-label="Increase adults"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pkg-labeled-field">
          <label id="ge-children-label">Children</label>
          <div className="stepper-control" role="group" aria-labelledby="ge-children-label">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjust("children", -1, 0, 8)}
              disabled={form.children <= 0}
              aria-label="Decrease children"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="stepper-value" aria-live="polite">
              {form.children} {form.children === 1 ? "Child" : "Children"}
            </span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjust("children", 1, 0, 8)}
              disabled={form.children >= 8}
              aria-label="Increase children"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="pkg-labeled-field">
        <label htmlFor="ge-budget">Budget Range</label>
        <div className="form-input-icon-wrap">
          <Wallet size={16} className="form-input-icon" aria-hidden="true" />
          <select
            id="ge-budget"
            name="budget_range"
            value={form.budget_range}
            onChange={handleChange}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="pkg-labeled-field">
        <label htmlFor="ge-req">Special Requirements (optional)</label>
        <textarea
          id="ge-req"
          name="requirements"
          rows={3}
          value={form.requirements}
          onChange={handleChange}
          placeholder="Honeymoon decor, vegetarian meals, senior-friendly pace, flights needed..."
        />
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" fullWidth loading={submitting} disabled={submitting}>
        {submitting ? "Sending Enquiry..." : (
          <>
            Customise This Itinerary <Send size={16} aria-hidden="true" />
          </>
        )}
      </Button>

      <div className="form-trust-strip" aria-label="Privacy and response assurance">
        <span><Check size={13} aria-hidden="true" /> Free custom itinerary</span>
        <span><Check size={13} aria-hidden="true" /> No obligation</span>
        <span><ShieldCheck size={13} aria-hidden="true" /> 100% private</span>
      </div>
    </form>
  );
}
