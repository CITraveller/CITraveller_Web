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
import { getAttributionPayload } from "../utils/utm";
import { buildWhatsAppUrl, trackContact, trackLead } from "../utils/tracking";
import Button from "./ui/Button";

/**
 * Quote / Plan My Trip inquiry form used inside QuoteModal on package & card flows.
 * - Inline field icons + crisp focus states
 * - Per-field validation + accessible error hints
 * - Travellers -/+ stepper (1–15)
 * - Trust micro-strip + WhatsApp success CTA
 */
function PackageQuoteForm({
  packageName = "",
  packageId = null,
  destination = "",
  onClose,
  leadSource = "",
  couponCode = "",
  submitLabel = "Plan My Trip",
}) {
  const todayIso = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    destination: destination || packageName || "",
    travel_date: "",
    travellers: 2,
    message: "",
    website: "", // Honeypot spam protection
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const resolvedDest = destination || packageName || "";
    if (resolvedDest) {
      setForm((prev) => ({ ...prev, destination: resolvedDest }));
    }
  }, [destination, packageName]);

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

  const adjustTravellers = (delta) => {
    setForm((prev) => ({
      ...prev,
      travellers: Math.max(1, Math.min(15, Number(prev.travellers || 2) + delta)),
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
      const message = [sourceLine, form.message, attr.summary].filter(Boolean).join("\n\n");
      const finalDestination = form.destination.trim() || destination || packageName;

      await inquiryService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        travel_date: form.travel_date,
        travellers: Number(form.travellers) || 2,
        destination: finalDestination,
        message,
        package_id: packageId,
        coupon_code: couponCode || undefined,
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
        utm_content: attr.utm_content,
        utm_term: attr.utm_term,
        fbclid: attr.fbclid,
        gclid: attr.gclid,
      });

      trackLead({
        contentName: packageName || finalDestination || "General Inquiry",
        leadSource: leadSource || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        name: form.name.trim(),
      });

      setSubmitted(true);
    } catch {
      setError("Could not submit your inquiry right now. Please try again or message us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waHref = buildWhatsAppUrl({
      packageName: packageName || form.destination || "a customized holiday",
    });
    return (
      <div className="inquiry-success" role="status" aria-live="polite">
        <div className="inquiry-success-mark">✓</div>
        <h3>Inquiry Received!</h3>
        <p>
          Thank you, <strong>{form.name}</strong>. Our travel specialist is preparing your customized{" "}
          <strong>{form.destination || packageName || "holiday"}</strong> quote and will call you within{" "}
          <strong>2 hours</strong>.
        </p>
        <div className="inquiry-success-actions">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            onClick={() => trackContact({ channel: "pkg_modal_success_whatsapp", contentName: packageName || form.destination })}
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

      <div className={`pkg-labeled-field${fieldErrors.name ? " is-invalid" : ""}`}>
        <label htmlFor="pq-name">
          Full Name <span aria-hidden="true">*</span>
        </label>
        <div className="form-input-icon-wrap">
          <User size={16} className="form-input-icon" aria-hidden="true" />
          <input
            id="pq-name"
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

      <div className="pkg-labeled-two-col">
        <div className={`pkg-labeled-field${fieldErrors.phone ? " is-invalid" : ""}`}>
          <label htmlFor="pq-phone">
            Phone / WhatsApp <span aria-hidden="true">*</span>
          </label>
          <div className="form-input-icon-wrap">
            <Phone size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pq-phone"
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

        <div className="pkg-labeled-field">
          <label htmlFor="pq-email">Email (optional)</label>
          <div className="form-input-icon-wrap">
            <Mail size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pq-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
          </div>
        </div>
      </div>

      <div className="pkg-labeled-field">
        <label htmlFor="pq-destination">Destination</label>
        <div className="form-input-icon-wrap">
          <MapPin size={16} className="form-input-icon" aria-hidden="true" />
          <input
            id="pq-destination"
            name="destination"
            type="text"
            value={form.destination}
            onChange={handleChange}
            placeholder="Kerala, Bali, Manali..."
          />
        </div>
      </div>

      <div className="pkg-labeled-two-col">
        <div className={`pkg-labeled-field${fieldErrors.travel_date ? " is-invalid" : ""}`}>
          <label htmlFor="pq-travel-date">Travel date</label>
          <div className="form-input-icon-wrap">
            <Calendar size={16} className="form-input-icon" aria-hidden="true" />
            <input
              id="pq-travel-date"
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

        <div className="pkg-labeled-field">
          <label id="pq-travellers-label">Travellers</label>
          <div className="stepper-control" role="group" aria-labelledby="pq-travellers-label">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjustTravellers(-1)}
              disabled={Number(form.travellers) <= 1}
              aria-label="Decrease travellers"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="stepper-value" aria-live="polite">
              {form.travellers} {Number(form.travellers) === 1 ? "Traveller" : "Travellers"}
            </span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => adjustTravellers(1)}
              disabled={Number(form.travellers) >= 15}
              aria-label="Increase travellers"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="pkg-labeled-field">
        <label htmlFor="pq-message">Notes / Preferences (optional)</label>
        <textarea
          id="pq-message"
          name="message"
          rows={2}
          value={form.message}
          onChange={handleChange}
          placeholder="Departure city, hotel preference, special occasion..."
        />
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      {couponCode ? (
        <p className="form-coupon-note">
          Coupon <strong>{couponCode}</strong> will be applied to this request.
        </p>
      ) : null}

      <div className="modal-sticky-submit">
        <Button type="submit" fullWidth loading={submitting} disabled={submitting}>
          {submitting ? "Sending your request..." : (
            <>
              {submitLabel === "Plan My Trip" ? "Enquire Now" : submitLabel} <Send size={16} aria-hidden="true" />
            </>
          )}
        </Button>
        <div className="form-trust-strip" aria-label="Privacy and response assurance">
          <span><Check size={13} aria-hidden="true" /> Free custom quote</span>
          <span><Check size={13} aria-hidden="true" /> 2-hr callback</span>
          <span><ShieldCheck size={13} aria-hidden="true" /> 100% private</span>
        </div>
      </div>
    </form>
  );
}

export default PackageQuoteForm;
