import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import { inquiryService } from "../services/inquiryService";
import { useDomesticDestinations } from "../hooks/useDomesticDestinations";
import { useInternationalDestinations } from "../hooks/useInternationalDestinations";
import { getAttributionPayload } from "../utils/utm";
import { buildWhatsAppUrl, trackContact, trackLead } from "../utils/tracking";
import Button from "./ui/Button";

const ADULTS_MIN = 1;
const ADULTS_MAX = 8;
const CHILDREN_MIN = 0;
const CHILDREN_MAX = 4;
const QUICK_DESTINATIONS = ["Kerala", "Bali", "Himachal", "Vietnam", "Andaman", "Goa"];

/**
 * Shared "Plan My Trip" popup form.
 * - Inline field icons + crisp focus states
 * - Real-time per-field validation + accessible inline error hints
 * - 1-tap popular destination quick chips
 * - Adults (1-8) and Children (0-4) -/+ steppers
 * - Pre-selects destination from page/card context
 * - Trust micro-strip + WhatsApp success CTA
 */
function PlanTripForm({
  onClose,
  defaultDestination = "",
  leadSource = "Header - Plan My Trip",
  submitLabel = "Enquire Now",
}) {
  const todayIso = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    destination: defaultDestination || "",
    travel_date: "",
    adults: 2,
    children: 0,
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const { data: domesticData, loading: domesticLoading } = useDomesticDestinations();
  const { data: intlData, loading: intlLoading } = useInternationalDestinations();
  const domesticDestinations = domesticData?.data || [];
  const internationalDestinations = intlData?.data || [];
  const destinationsLoading = domesticLoading || intlLoading;

  useEffect(() => {
    if (defaultDestination) {
      setForm((prev) => ({ ...prev, destination: defaultDestination }));
    }
  }, [defaultDestination]);

  const handleChange = (event) => {
    const { name, value } = event.target;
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

  const adjustCount = (field, delta, min, max) => {
    setForm((prev) => ({
      ...prev,
      [field]: Math.max(min, Math.min(max, Number(prev[field]) + delta)),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || submitted) return;
    if (form.website) return;

    const cleanPhone = form.phone.replace(/[^\d+]/g, "");
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = "Please enter your full name.";
    }
    if (cleanPhone.length < 10) {
      nextErrors.phone = "Enter a valid 10-digit phone or WhatsApp number.";
    }
    if (form.travel_date && form.travel_date < todayIso) {
      nextErrors.travel_date = "Please choose today or a future travel date.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError("");
      return;
    }

    setFieldErrors({});
    setError("");
    setSubmitting(true);

    try {
      const attr = getAttributionPayload();
      const sourceLine = leadSource ? `Captured from ${leadSource}` : "";
      const adults = Number(form.adults) || 1;
      const children = Number(form.children) || 0;
      const groupLine = `Adults: ${adults}, Children: ${children}`;
      const message = [sourceLine, groupLine, attr.summary].filter(Boolean).join("\n\n");

      await inquiryService.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        destination: form.destination,
        travel_date: form.travel_date,
        travellers: Math.max(1, adults + children),
        message,
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
        utm_content: attr.utm_content,
        utm_term: attr.utm_term,
        fbclid: attr.fbclid,
        gclid: attr.gclid,
      });

      trackLead({
        contentName: form.destination || "General Inquiry",
        leadSource: leadSource || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        name: form.name.trim(),
      });

      setSubmitted(true);
    } catch {
      setError("Could not reach the server. Please try again or chat with us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waHref = buildWhatsAppUrl({
      packageName: form.destination || "a customized trip",
    });
    return (
      <div className="inquiry-success" role="status" aria-live="polite">
        <div className="inquiry-success-mark">✓</div>
        <h3>We have your inquiry</h3>
        <p>
          Thank you, <strong>{form.name}</strong>. A travel specialist will call you within{" "}
          <strong>2 hours</strong>. Want an immediate response?
        </p>
        <div className="inquiry-success-actions">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            onClick={() => trackContact({ channel: "modal_success_whatsapp", contentName: form.destination })}
          >
            <MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp
          </a>
          {onClose ? (
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
          ) : null}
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
          <label htmlFor="pt-name">
            Full Name <span aria-hidden="true">*</span>
          </label>
          <div className="form-input-icon-wrap">
            <User size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pt-name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Priya Sharma"
              aria-invalid={Boolean(fieldErrors.name)}
              required
            />
          </div>
          {fieldErrors.name ? <span className="field-error-msg" role="alert">{fieldErrors.name}</span> : null}
        </div>

        <div className={`pkg-labeled-field${fieldErrors.phone ? " is-invalid" : ""}`}>
          <label htmlFor="pt-phone">
            Phone / WhatsApp <span aria-hidden="true">*</span>
          </label>
          <div className="form-input-icon-wrap">
            <Phone size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pt-phone"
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
        <div className="pkg-labeled-field">
          <label htmlFor="pt-destination">Destination</label>
          <div className="form-input-icon-wrap">
            <MapPin size={16} className="form-input-icon" aria-hidden="true" />
            <select id="pt-destination" name="destination" value={form.destination} onChange={handleChange}>
              <option value="">Select destination</option>
              {form.destination &&
                !domesticDestinations.some((d) => d.name === form.destination) &&
                !internationalDestinations.some((d) => d.name === form.destination) && (
                  <option value={form.destination}>{form.destination}</option>
                )}
              {!destinationsLoading && domesticDestinations.length > 0 && (
                <optgroup label="Domestic">
                  {domesticDestinations.map((dest) => (
                    <option key={`dom-${dest.id || dest.slug}`} value={dest.name}>
                      {dest.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {!destinationsLoading && internationalDestinations.length > 0 && (
                <optgroup label="International">
                  {internationalDestinations.map((dest) => (
                    <option key={`intl-${dest.id || dest.slug}`} value={dest.name}>
                      {dest.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        <div className={`pkg-labeled-field${fieldErrors.travel_date ? " is-invalid" : ""}`}>
          <label htmlFor="pt-travel-date">Travel date</label>
          <div className="form-input-icon-wrap">
            <Calendar size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pt-travel-date"
              name="travel_date"
              type="date"
              value={form.travel_date}
              onChange={handleChange}
              min={todayIso}
              aria-invalid={Boolean(fieldErrors.travel_date)}
            />
          </div>
          {fieldErrors.travel_date ? (
            <span className="field-error-msg" role="alert">{fieldErrors.travel_date}</span>
          ) : null}
        </div>
      </div>

      <div className="form-quick-chips" role="group" aria-label="Quick destination picks">
        <span className="form-quick-chips-label">Popular:</span>
        {QUICK_DESTINATIONS.map((dest) => {
          const isSelected = form.destination.toLowerCase() === dest.toLowerCase();
          return (
            <button
              key={dest}
              type="button"
              className={`form-quick-chip${isSelected ? " is-active" : ""}`}
              aria-pressed={isSelected}
              onClick={() => setForm((prev) => ({ ...prev, destination: dest }))}
            >
              {dest}
            </button>
          );
        })}
      </div>

      <div className="pkg-labeled-two-col">
        <div className="pkg-labeled-field">
          <label id="pt-adults-label">Adults (1–8)</label>
          <div className="stepper-control" role="group" aria-labelledby="pt-adults-label">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjustCount("adults", -1, ADULTS_MIN, ADULTS_MAX)}
              disabled={form.adults <= ADULTS_MIN}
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
              onClick={() => adjustCount("adults", 1, ADULTS_MIN, ADULTS_MAX)}
              disabled={form.adults >= ADULTS_MAX}
              aria-label="Increase adults"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pkg-labeled-field">
          <label id="pt-children-label">Children (0–4)</label>
          <div className="stepper-control" role="group" aria-labelledby="pt-children-label">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjustCount("children", -1, CHILDREN_MIN, CHILDREN_MAX)}
              disabled={form.children <= CHILDREN_MIN}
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
              onClick={() => adjustCount("children", 1, CHILDREN_MIN, CHILDREN_MAX)}
              disabled={form.children >= CHILDREN_MAX}
              aria-label="Increase children"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="pkg-labeled-field">
        <label htmlFor="pt-email">Email (optional)</label>
        <div className="form-input-icon-wrap">
          <Mail size={16} className="form-input-icon" aria-hidden="true" />
          <input
            id="pt-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
        </div>
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="modal-sticky-submit">
        <Button type="submit" fullWidth loading={submitting} disabled={submitting}>
          {submitting ? "Sending..." : (
            <>
              {submitLabel} <Send size={16} aria-hidden="true" />
            </>
          )}
        </Button>
        <div className="form-trust-strip" aria-label="Privacy and response assurance">
          <span><Check size={13} aria-hidden="true" /> Free custom itinerary</span>
          <span><Check size={13} aria-hidden="true" /> 2-hr callback</span>
          <span><ShieldCheck size={13} aria-hidden="true" /> 100% private</span>
        </div>
      </div>
    </form>
  );
}

export default PlanTripForm;
