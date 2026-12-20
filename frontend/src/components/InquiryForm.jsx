import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { inquiryService } from "../services/inquiryService";
import { getAttributionPayload } from "../utils/utm";
import { trackLead } from "../utils/tracking";
import Button from "./ui/Button";

function InquiryForm({
  packageName = "",
  packageId = null,
  destination = "",
  onClose,
  leadSource = "",
  initialMessage = "",
  submitLabel = "Get Quote",
  couponCode = "",
}) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    destination: destination || packageName,
    travel_date: "",
    travellers: 2,
    message: initialMessage,
    website: "", // Honeypot spam trap
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.website) return;
    if (!form.name.trim() || form.phone.replace(/[^\d+]/g, "").length < 10) {
      setError("Name and a valid 10-digit phone number are required.");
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
        phone: form.phone.trim(),
        email: form.email.trim(),
        destination: form.destination || destination || packageName,
        travel_date: form.travel_date,
        travellers: form.travellers,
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
        contentName: packageName || form.destination || "General Inquiry",
        leadSource: leadSource || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        name: form.name.trim(),
      });
      setSubmitted(true);
      if (onClose) onClose();
      navigate(`/thank-you?package=${encodeURIComponent(packageName || form.destination || "")}`);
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
    <form onSubmit={handleSubmit} className="inquiry-form">
      <div className="form-grid">
        <label className="form-field">
          <span>Full Name <em>*</em></span>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            required
          />
        </label>

        <label className="form-field">
          <span>Phone Number <em>*</em></span>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            required
          />
        </label>

        <label className="form-field">
          <span>Email <small>(optional)</small></span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="your@email.com"
          />
        </label>

        <label className="form-field">
          <span>Destination / Package</span>
          <input
            name="destination"
            value={form.destination}
            onChange={handleChange}
            placeholder="Goa, Kerala, Dubai..."
          />
        </label>

        <label className="form-field">
          <span>Travel Date <small>(optional)</small></span>
          <input
            name="travel_date"
            type="date"
            value={form.travel_date}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
          />
        </label>

        <label className="form-field">
          <span>Number of Travellers</span>
          <select name="travellers" value={form.travellers} onChange={handleChange}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
              <option key={number} value={number}>
                {number} {number === 1 ? "person" : "people"}
              </option>
            ))}
            <option value={15}>10+ people (Group)</option>
          </select>
        </label>

        <label className="form-field form-field-wide">
          <span>Message / Requirements <small>(optional)</small></span>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Tell us about your preferred destination, dates, hotel type, and special requests."
          />
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      {couponCode ? (
        <p className="form-coupon-note">
          Coupon <strong>{couponCode}</strong> will be applied to this request.
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? "Sending..." : submitLabel}
      </Button>

      <p className="form-disclaimer">Your information is private. We never spam or share your details.</p>
    </form>
  );
}

export default InquiryForm;
