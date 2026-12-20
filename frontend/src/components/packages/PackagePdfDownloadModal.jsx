import { useState } from "react";
import { Download, X } from "lucide-react";
import Button from "../ui/Button";
import { inquiryService } from "../../services/inquiryService";
import { WHATSAPP_NUMBER } from "../../app/config";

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

  const generatePdf = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 44;
    const maxWidth = pageWidth - margin * 2;
    let y = 52;

    const addText = (text, size = 11, bold = false, color = [15, 23, 42]) => {
      if (!text) return;
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(String(text), maxWidth);
      for (const line of lines) {
        if (y > 770) {
          doc.addPage();
          y = 52;
        }
        doc.text(line, margin, y);
        y += size * 1.45;
      }
    };

    addText("CITraveller — Custom Trip Itinerary", 10, true, [217, 119, 6]);
    y += 4;
    addText(pkg.title || "Tour Package", 20, true, [15, 23, 42]);
    y += 4;
    const summaryParts = [
      pkg.destination ? `Destination: ${pkg.destination}` : "",
      pkg.days ? `Duration: ${pkg.days} Days / ${pkg.nights || Math.max(0, pkg.days - 1)} Nights` : "",
      finalPrice > 0 ? `Starting Price: INR ${Number(finalPrice).toLocaleString("en-IN")} per person` : "",
    ].filter(Boolean);
    addText(summaryParts.join("  |  "), 10, false, [71, 85, 105]);
    y += 12;

    if (pkg.description) {
      addText("Overview", 13, true);
      y += 2;
      addText(pkg.description, 10.5, false, [51, 65, 85]);
      y += 10;
    }

    if (itinerary.length > 0) {
      addText("Day-by-Day Itinerary", 13, true);
      y += 4;
      itinerary.forEach((day, idx) => {
        const dayNum = day.day || idx + 1;
        addText(`Day ${dayNum}: ${day.title || `Day ${dayNum}`}`, 11, true, [15, 23, 42]);
        if (day.description) addText(day.description, 10, false, [71, 85, 105]);
        y += 6;
      });
    }

    if (inclusions.length > 0) {
      y += 4;
      addText("Inclusions", 13, true);
      inclusions.forEach((item) => addText(`• ${item}`, 10, false, [22, 101, 52]));
    }

    if (exclusions.length > 0) {
      y += 6;
      addText("Exclusions", 13, true);
      exclusions.forEach((item) => addText(`• ${item}`, 10, false, [153, 27, 27]));
    }

    y += 14;
    addText(`Questions or customisation? WhatsApp us at +${WHATSAPP_NUMBER} or visit https://www.citraveller.com/`, 9.5, false, [100, 116, 139]);

    const safeName = String(pkg.slug || pkg.title || "itinerary")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "");
    doc.save(`CITraveller-${safeName}.pdf`);
  };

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

      await generatePdf();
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
