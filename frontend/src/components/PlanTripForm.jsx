import { useEffect, useState } from "react";
import { Minus, Plus, Send, MessageCircle } from "lucide-react";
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

/**
 * Shared "Plan My Trip" popup form.
 * - Visible labels including "Travel date" (blocks past dates)
 * - Darker placeholder and helper text for high contrast
 * - Adults (1-8) and Children (0-4) -/+ steppers
 * - Pre-selects destination from page/card context
 * - Inline validation, loading state, success screen with WhatsApp CTA, no double submit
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
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    if (error) setError("");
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
    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (cleanPhone.length < 10) {
      setError("Please enter a valid 10-digit phone or WhatsApp number.");
      return;
    }
    if (form.travel_date && form.travel_date < todayIso) {
      setError("Please select today or a future travel date.");
      return;
    }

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
        <div className="pkg-labeled-field">
          <label htmlFor="pt-name">
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="pt-name"
            name="name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Priya Sharma"
            required
          />
        </div>

        <div className="pkg-labeled-field">
          <label htmlFor="pt-phone">
            Phone / WhatsApp <span aria-hidden="true">*</span>
          </label>
          <input
            id="pt-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            required
          />
        </div>
      </div>

      <div className="pkg-labeled-two-col">
        <div className="pkg-labeled-field">
          <label htmlFor="pt-destination">Destination</label>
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

        <div className="pkg-labeled-field">
          <label htmlFor="pt-travel-date">Travel date</label>
          <input
            id="pt-travel-date"
            name="travel_date"
            type="date"
            value={form.travel_date}
            onChange={handleChange}
            min={todayIso}
          />
        </div>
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
        <p className="form-helper-note">
          Your information is private. We never spam or share your details.
        </p>
      </div>
    </form>
  );
}

export default PlanTripForm;
