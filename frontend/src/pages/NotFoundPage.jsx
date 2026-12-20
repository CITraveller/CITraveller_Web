import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuoteModal from "../components/QuoteModal";
import InquiryForm from "../components/InquiryForm";

function NotFoundPage() {
  const [showQuote, setShowQuote] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>

        {/* Decorative blobs */}
        <div style={{ position: "absolute", top: "-80px", left: "-80px", width: "400px", height: "400px", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,165,0,0.08), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "-80px", right: "-80px", width: "350px", height: "350px", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,215,0,0.07), transparent 70%)", pointerEvents: "none" }} />

        {/* 404 large text */}
        <div style={{
          fontSize: "clamp(100px, 18vw, 180px)",
          fontWeight: "900",
          lineHeight: "1",
          marginBottom: "0",
          background: "linear-gradient(135deg, #FFD700, #FFA500)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          fontFamily: "'Georgia', serif",
          letterSpacing: "-4px",
          userSelect: "none",
        }}>
          404
        </div>

        {/* Divider line */}
        <div style={{ width: "60px", height: "3px", background: "linear-gradient(90deg, #FFD700, #FFA500)", borderRadius: "2px", margin: "8px auto 28px" }} />

        {/* Heading */}
        <h1 style={{
          margin: "0 0 16px",
          fontSize: "clamp(22px, 4vw, 36px)",
          fontWeight: "800",
          color: "#fff",
          fontFamily: "'Georgia', serif",
          lineHeight: "1.2",
        }}>
          Page Not Found
        </h1>

        {/* Subtext */}
        <p style={{
          margin: "0 0 40px",
          fontSize: "16px",
          color: "rgba(255,255,255,0.6)",
          maxWidth: "420px",
          lineHeight: "1.65",
        }}>
          The page you requested does not exist. But your next great adventure does — let us help you find it.
        </p>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
          {/* Explore Packages */}
          <button
            onClick={() => navigate("/tours")}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              padding: "14px 30px",
              background: "linear-gradient(135deg, #FFD700, #FFA500)",
              border: "none", borderRadius: "999px",
              color: "#1e293b", fontSize: "15px", fontWeight: "800",
              cursor: "pointer", letterSpacing: "0.3px",
              boxShadow: "0 4px 20px rgba(255,165,0,0.35)",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(255,165,0,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(255,165,0,0.35)"; }}
          >
            🧭 Explore Packages
          </button>

          {/* Plan a Trip */}
          <button
            onClick={() => setShowQuote(true)}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              padding: "14px 30px",
              background: "transparent",
              border: "2px solid rgba(255,255,255,0.75)",
              borderRadius: "999px",
              color: "#fff", fontSize: "15px", fontWeight: "700",
              cursor: "pointer", letterSpacing: "0.3px",
              transition: "background 0.2s, border-color 0.2s, transform 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.10)"; e.currentTarget.style.borderColor = "#fff"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.75)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            ✈️ Plan a Trip
          </button>
        </div>

        {/* Back to home subtle link */}
        <button
          onClick={() => navigate("/")}
          style={{
            marginTop: "32px", background: "none", border: "none",
            color: "rgba(255,255,255,0.35)", fontSize: "13px",
            cursor: "pointer", textDecoration: "underline",
            textUnderlineOffset: "3px", transition: "color 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
          onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}
        >
          ← Back to Home
        </button>
      </div>

      {/* Plan a Trip inquiry modal */}
      <QuoteModal
        open={showQuote}
        title="Plan Your Dream Trip"
        subtitle="We'll call you within 2 hours"
        onClose={() => setShowQuote(false)}
      >
        <InquiryForm onClose={() => setShowQuote(false)} />
      </QuoteModal>
    </>
  );
}

export default NotFoundPage;
