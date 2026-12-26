import { useState } from "react";
import { useLocation } from "react-router-dom";
import { getConsentStatus, setConsentStatus } from "../utils/tracking";

export default function CookieConsentBanner() {
  const [status, setStatus] = useState(() => getConsentStatus());
  const { pathname } = useLocation();

  if (status !== "unknown") return null;

  const hasStickyBottomBar =
    pathname.startsWith("/package/") || pathname.startsWith("/destinations/");

  const handleChoice = (choice) => {
    setConsentStatus(choice);
    setStatus(choice);
  };

  return (
    <aside
      role="region"
      aria-label="Cookie preferences"
      className={`cookie-consent-banner${hasStickyBottomBar ? " cookie-consent-banner--above-sticky" : ""}`}
    >
      <p className="cookie-consent-text">
        We use cookies to measure ad performance and personalize trip recommendations.{" "}
        <a href="/privacy-policy" className="cookie-consent-link">
          Privacy Policy
        </a>
      </p>
      <div className="cookie-consent-actions">
        <button
          type="button"
          className="cookie-consent-btn cookie-consent-btn--secondary"
          onClick={() => handleChoice("declined")}
        >
          Essential Only
        </button>
        <button
          type="button"
          className="cookie-consent-btn cookie-consent-btn--primary"
          onClick={() => handleChoice("accepted")}
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
