import { useState } from "react";
import { Download, X } from "lucide-react";
import Button from "../ui/Button";
import { inquiryService } from "../../services/inquiryService";
import { generateItineraryPdf } from "../../utils/generateItineraryPdf";

export default function PackagePdfDownloadModal({
  open,
  onClose,
  pkg,
  itinerary = [],
  inclusions = [],
  exclusions = [],
  finalPrice = 0,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!open || !pkg) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (!name.trim() || cleanPhone.length < 10) {
      setError("Please enter your name and a valid 10-digit WhatsApp number.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await inquiryService.create({
        name: name.trim(),
        phone: phone.trim(),
        email: "",
        destination: pkg.destination || pkg.title,
        package_id: pkg.id,
        message: `Downloaded PDF itinerary for "${pkg.title}"`,
      }).catch(() => {});

      await generateItineraryPdf({
        pkg,
        itinerary,
        inclusions,
        exclusions,
        finalPrice,
      });
      onClose?.();
    } catch {
      setError("Could not generate the PDF right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="pd-pdf-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pd-pdf-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="pd-pdf-modal-card">
        <button
          type="button"
          className="pd-pdf-modal-close"
          onClick={onClose}
          aria-label="Close download itinerary dialog"
        >
          <X size={20} />
        </button>

        <h3 id="pd-pdf-modal-title">Download Itinerary (PDF)</h3>
        <p className="pd-pdf-modal-sub">
          Enter your name and WhatsApp number to download the day-by-day itinerary for{" "}
          <strong>{pkg.title}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="pd-pdf-form">
          <label className="pd-pdf-label">
            <span>Full Name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </label>

          <label className="pd-pdf-label">
            <span>WhatsApp Number *</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </label>

          {error ? <p className="form-error" role="alert">{error}</p> : null}

          <Button type="submit" fullWidth disabled={submitting} style={{ minHeight: "48px" }}>
            <Download size={16} /> {submitting ? "Preparing PDF..." : "Download PDF Itinerary"}
          </Button>
        </form>
      </div>
    </div>
  );
}
