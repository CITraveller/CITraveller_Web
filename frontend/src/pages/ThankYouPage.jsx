import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, MessageCircle } from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { buildWhatsAppUrl, trackContact } from "../utils/tracking";

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const packageName = params.get("package") || "";
  const waHref = buildWhatsAppUrl({
    packageName,
    customText: packageName
      ? `Hi CITraveller! I just submitted an inquiry for "${packageName}". Looking forward to the itinerary!`
      : "Hi CITraveller! I just submitted a trip inquiry on your website.",
  });

  return (
    <section
      style={{
        minHeight: "70vh",
        display: "grid",
        placeItems: "center",
        padding: "110px 5% 60px",
        background: "#f8fafc",
      }}
    >
      <SeoHead
        title="Thank You for Your Inquiry | CITraveller"
        description="We have received your travel inquiry and will reach out shortly."
        canonical="/thank-you"
        robots="noindex, nofollow"
      />
      <div
        style={{
          maxWidth: "540px",
          width: "100%",
          background: "#ffffff",
          borderRadius: "18px",
          padding: "36px 28px",
          textAlign: "center",
          boxShadow: "0 14px 40px rgba(15, 23, 42, 0.08)",
          border: "1px solid #e2e8f0",
        }}
      >
        <CheckCircle2 size={54} color="#22c55e" style={{ margin: "0 auto 14px" }} />
        <h1 style={{ margin: "0 0 10px", fontSize: "28px", color: "#0f172a" }}>
          We’ve Got Your Trip Inquiry!
        </h1>
        <p style={{ margin: "0 0 22px", color: "#475569", lineHeight: 1.6 }}>
          {packageName ? (
            <>
              Our specialist is preparing your customized quote for <strong>{packageName}</strong>.
            </>
          ) : (
            "Our travel specialist is preparing your customized itinerary and quote."
          )}{" "}
          Want an instant reply? Message us directly on WhatsApp.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px" }}>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContact({ channel: "whatsapp_thank_you", contentName: packageName })}
            style={{
              minHeight: "48px",
              padding: "0 20px",
              borderRadius: "10px",
              background: "#25d366",
              color: "#ffffff",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
            }}
          >
            <MessageCircle size={18} /> Chat on WhatsApp
          </a>
          <Link
            to="/tours"
            style={{
              minHeight: "48px",
              padding: "0 20px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              color: "#0f172a",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              textDecoration: "none",
            }}
          >
            Explore More Packages
          </Link>
        </div>
      </div>
    </section>
  );
}
