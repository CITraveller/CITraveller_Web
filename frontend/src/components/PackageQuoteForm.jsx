import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { inquiryService } from "../services/inquiryService";
import { getAttributionPayload } from "../utils/utm";
import { buildWhatsAppUrl, trackContact, trackLead } from "../utils/tracking";
import Button from "./ui/Button";

/**
 * Quote / Plan My Trip inquiry form used inside QuoteModal.
 * - Pre-selects destination (e.g. "Kerala" when opened from a Kerala package)
 * - Uses visible accessible <label> elements (including "Travel date")
 * - Blocks past travel dates via `min` + validation
 * - Shows clear inline errors, loading state, success confirmation, and guards against double submit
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
    travellers: "2",
    message: "",
    website: "", // Honeypot spam protection
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const resolvedDest = destination || packageName || "";
    if (resolvedDest) {
      setForm((prev) => ({ ...prev, destination: resolvedDest }));
    }
  }, [destination, packageName]);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || submitted) return; // Prevent double submission
    if (form.website) return; // Spam bot caught by honeypot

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
      setError("Please choose today or a future travel date.");
      return;
    }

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
        travellers: form.travellers || 2,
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
    return (
      <div className="inquiry-success" role="status" aria-live="polite">
        <div className="inquiry-success-mark">✓</div>
        <h3>Inquiry Received!</h3>
        <p>
          Thank you, <strong>{form.name}</strong>. Our travel specialist is preparing your customized{" "}
          <strong>{form.destination || packageName || "holiday"}</strong> quote and will reach out shortly.
          You can also WhatsApp us anytime at{" "}
          <a href="https://wa.me/917030306620" target="_blank" rel="noopener noreferrer">
            +91 70303 06620
          </a>.
        </p>
        {onClose ? (
          <Button onClick={onClose} style={{ minHeight: "48px" }}>
            Done
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pkg-quote-form pkg-quote-form--labeled" noValidate>
      {/* Hidden honeypot */}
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

      <div className="pkg-labeled-field">
        <label htmlFor="pq-name">
          Full Name <span aria-hidden="true">*</span>
        </label>
        <input
          id="pq-name"
          name="name"
          type="text"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Priya Sharma"
          required
        />
      </div>

      <div className="pkg-labeled-two-col">
        <div className="pkg-labeled-field">
          <label htmlFor="pq-phone">
            Phone / WhatsApp <span aria-hidden="true">*</span>
          </label>
          <input
            id="pq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            required
          />
        </div>

        <div className="pkg-labeled-field">
          <label htmlFor="pq-email">Email</label>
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

      <div className="pkg-labeled-field">
        <label htmlFor="pq-destination">Destination</label>
        <input
          id="pq-destination"
          name="destination"
          type="text"
          value={form.destination}
          onChange={handleChange}
          placeholder="Kerala, Bali, Manali..."
        />
      </div>

      <div className="pkg-labeled-two-col">
        <div className="pkg-labeled-field">
          <label htmlFor="pq-travel-date">Travel date</label>
          <input
            id="pq-travel-date"
            name="travel_date"
            type="date"
            value={form.travel_date}
            onChange={handleChange}
            min={todayIso}
          />
        </div>

        <div className="pkg-labeled-field">
          <label htmlFor="pq-travellers">Travellers</label>
          <select
            id="pq-travellers"
            name="travellers"
            value={form.travellers}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
              <option key={number} value={String(number)}>
                {number} {number === 1 ? "Traveller" : "Travellers"}
              </option>
            ))}
            <option value="15">10+ Travellers</option>
          </select>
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
      </div>
    </form>
  );
}

export default PackageQuoteForm;
