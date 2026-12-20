import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { inquiryService } from "../services/inquiryService";
import { getAttributionPayload } from "../utils/utm";
import { trackLead } from "../utils/tracking";
import Button from "./ui/Button";

// Simple "Get Quote" form used inside the package quote modal (see the
// packageSummary header rendered by QuoteModal). Minimal friction: name +
// phone required; email, travel date & traveller count optional.
function PackageQuoteForm({
  packageName = "",
  packageId = null,
  destination = "",
  onClose,
  leadSource = "",
  couponCode = "",
  submitLabel = "Get Quote",
}) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    travel_date: "",
    travellers: "",
    message: "",
    website: "", // Honeypot spam protection
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.website) return; // Spam bot caught by honeypot
    const cleanPhone = form.phone.replace(/[^\d+]/g, "");
    if (!form.name.trim() || cleanPhone.length < 10) {
      setError("Please fill in your name and a valid 10-digit phone or WhatsApp number.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const attr = getAttributionPayload();
      const sourceLine = leadSource ? `Captured from ${leadSource}` : "";
      const message = [sourceLine, form.message, attr.summary].filter(Boolean).join("\n\n");
      await inquiryService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        travel_date: form.travel_date,
        travellers: form.travellers || 2,
        destination: destination || packageName,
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
        contentName: packageName || destination || "General Inquiry",
        leadSource: leadSource || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        name: form.name.trim(),
      });
      setSubmitted(true);
      if (onClose) onClose();
      navigate(`/thank-you?package=${encodeURIComponent(packageName || destination || "")}`);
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
        {onClose ? <Button onClick={onClose}>Close</Button> : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pkg-quote-form">
      <label className="pkg-quote-field">
        <span className="sr-only">Full Name (required)</span>
        <input
          name="name"
          aria-label="Full Name"
          value={form.name}
          onChange={handleChange}
          placeholder="Full Name"
          required
          style={{ minHeight: "44px" }}
        />
        <em aria-hidden="true">*</em>
      </label>

      <label className="pkg-quote-field">
        <span className="sr-only">Email Address (required)</span>
        <input
          name="email"
          type="email"
          aria-label="Email Address"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          required
          style={{ minHeight: "44px" }}
        />
        <em aria-hidden="true">*</em>
      </label>

      <div className="pkg-quote-phone-row">
        <span className="pkg-quote-code" aria-hidden="true">
          +91 <ChevronDown size={14} />
        </span>
        <label className="pkg-quote-field pkg-quote-field-grow">
          <span className="sr-only">Phone or WhatsApp Number (required)</span>
          <input
            name="phone"
            type="tel"
            aria-label="Phone or WhatsApp Number"
            value={form.phone}
            onChange={handleChange}
            placeholder="Your Phone / WhatsApp"
            required
            style={{ minHeight: "44px" }}
          />
          <em aria-hidden="true">*</em>
        </label>
      </div>

      <div className="pkg-quote-two-col">
        <label className="pkg-quote-field pkg-quote-date-field">
          <span className="sr-only">Travel Date (required)</span>
          {!form.travel_date ? (
            <span className="pkg-quote-floating-label" aria-hidden="true">
              Travel Date<em>*</em>
            </span>
          ) : null}
          <input
            name="travel_date"
            type="date"
            aria-label="Travel Date"
            value={form.travel_date}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            required
            style={{ minHeight: "44px" }}
          />
        </label>

        <label className="pkg-quote-field">
          <span className="sr-only">Traveller Count (required)</span>
          <select
            name="travellers"
            aria-label="Traveller Count"
            value={form.travellers}
            onChange={handleChange}
            required
            style={{ minHeight: "44px" }}
          >
            <option value="" disabled>
              Traveller Count
            </option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
              <option key={number} value={number}>
                {number} {number === 1 ? "Traveller" : "Travellers"}
              </option>
            ))}
            <option value={15}>10+ Travellers</option>
          </select>
          <em aria-hidden="true">*</em>
        </label>
      </div>

      <label className="pkg-quote-field pkg-quote-field-wide">
        <span className="sr-only">Additional Message</span>
        <textarea
          name="message"
          aria-label="Additional Message"
          value={form.message}
          onChange={handleChange}
          placeholder="Message..."
        />
      </label>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      {couponCode ? (
        <p className="form-coupon-note">
          Coupon <strong>{couponCode}</strong> will be applied to this request.
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={submitting} style={{ minHeight: "48px" }}>
        {submitting ? "Sending..." : submitLabel}
      </Button>
    </form>
  );
}

export default PackageQuoteForm;
