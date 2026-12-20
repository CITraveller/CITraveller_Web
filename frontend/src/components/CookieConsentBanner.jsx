import { useState } from "react";
import { getConsentStatus, setConsentStatus } from "../utils/tracking";

export default function CookieConsentBanner() {
  const [status, setStatus] = useState(() => getConsentStatus());

  if (status !== "unknown") return null;

  const handleChoice = (choice) => {
    setConsentStatus(choice);
    setStatus(choice);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie preferences"
      style={{
        position: "fixed",
        bottom: "16px",
        left: "16px",
        right: "16px",
        maxWidth: "560px",
        margin: "0 auto",
        zIndex: 9990,
        background: "#0f172a",
        color: "#f8fafc",
        borderRadius: "14px",
        padding: "16px 18px",
        boxShadow: "0 16px 40px rgba(15, 23, 42, 0.32)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        fontSize: "13.5px",
        lineHeight: 1.5,
      }}
    >
      <p style={{ margin: 0, flex: "1 1 260px", color: "#e2e8f0" }}>
        We use cookies to measure ad performance and personalize trip recommendations. You can accept or limit to essential cookies.{" "}
        <a href="/privacy-policy" style={{ color: "#fbbf24", textDecoration: "underline" }}>
          Privacy Policy
        </a>
      </p>
      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => handleChoice("declined")}
          style={{
            minHeight: "44px",
            padding: "0 14px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.28)",
            background: "transparent",
            color: "#f8fafc",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice("accepted")}
          style={{
            minHeight: "44px",
            padding: "0 16px",
            borderRadius: "10px",
            border: "none",
            background: "linear-gradient(135deg, #FFD700, #FFA500)",
            color: "#0f172a",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
