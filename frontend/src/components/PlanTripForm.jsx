import { useState } from "react";
import { User, Phone as PhoneIcon, Mail, MapPin, Calendar, Baby, Send, ChevronDown } from "lucide-react";
import { inquiryService } from "../services/inquiryService";
import { useDomesticDestinations } from "../hooks/useDomesticDestinations";
import { useInternationalDestinations } from "../hooks/useInternationalDestinations";
import Button from "./ui/Button";

// Used only by the header "Plan a Trip" popup. All fields are shown
// directly (no expand/collapse) with a live destination dropdown sourced
// from the destinations already published on the site.
function PlanTripForm({ onClose, leadSource = "Header - Plan a Trip", submitLabel = "Enquire Now" }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    destination: "",
    travel_date: "",
    adults: 2,
    children: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const { data: domesticData, loading: domesticLoading } = useDomesticDestinations();
  const { data: intlData, loading: intlLoading } = useInternationalDestinations();
  const domesticDestinations = domesticData?.data || [];
  const internationalDestinations = intlData?.data || [];
  const destinationsLoading = domesticLoading || intlLoading;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setError("Name and phone number are required.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const sourceLine = leadSource ? `Captured from ${leadSource}` : "";
      const adults = Number(form.adults) || 0;
      const children = Number(form.children) || 0;
      const groupLine = `Adults: ${adults}, Children: ${children}`;
      const message = [sourceLine, groupLine].filter(Boolean).join("\n\n");

      await inquiryService.create({
        name: form.name,
        phone: form.phone,
        email: form.email,
        destination: form.destination,
        travel_date: form.travel_date,
        travellers: Math.max(1, adults + children),
        message,
      });

      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: form.destination || "General Inquiry",
          content_category: "Tour Package",
          lead_source: leadSource || undefined,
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
        {onClose ? <Button onClick={onClose}>Close</Button> : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="inquiry-form inquiry-form-pill">
      <div className="form-grid form-grid-single">
        <label className="form-field">
          <div className="form-input-icon">
            <User size={17} className="field-icon" />
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name*"
              required
            />
          </div>
        </label>

        <div className="phone-row">
          <span className="phone-code">
            +91 <ChevronDown size={14} />
          </span>
          <label className="form-field phone-field-grow">
            <div className="form-input-icon">
              <PhoneIcon size={17} className="field-icon" />
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your phone number*"
                required
              />
            </div>
          </label>
        </div>

        <label className="form-field">
          <div className="form-input-icon form-input-select">
            <MapPin size={17} className="field-icon" />
            <select name="destination" value={form.destination} onChange={handleChange}>
              <option value="">-- Select destination --</option>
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
            <ChevronDown size={16} className="field-chevron" />
          </div>
        </label>

        <label className="form-field">
          <div className="form-input-icon">
            <Calendar size={17} className="field-icon" />
            <input
              name="travel_date"
              type="date"
              value={form.travel_date}
              onChange={handleChange}
              min={new Date().toISOString().split("T")[0]}
              placeholder="Travel date (Optional)"
            />
          </div>
        </label>

        <div className="form-two-col">
          <label className="form-field">
            <div className="form-input-icon form-input-select">
              <User size={17} className="field-icon" />
              <select name="adults" value={form.adults} onChange={handleChange}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Adult" : "Adults"}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="field-chevron" />
            </div>
          </label>

          <label className="form-field">
            <div className="form-input-icon form-input-select">
              <Baby size={17} className="field-icon" />
              <select name="children" value={form.children} onChange={handleChange}>
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Child" : "Children"}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="field-chevron" />
            </div>
          </label>
        </div>

        <label className="form-field">
          <div className="form-input-icon">
            <Mail size={17} className="field-icon" />
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email (Optional)"
            />
          </div>
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <Button type="submit" fullWidth disabled={submitting} className="plan-trip-submit">
        {submitting ? "Sending..." : (
          <>
            {submitLabel} <Send size={16} />
          </>
        )}
      </Button>

      <p className="form-disclaimer">
        <span className="form-disclaimer-lock">🔒</span> Your information is private. We never spam or share your details.
      </p>
    </form>
  );
}

export default PlanTripForm;
