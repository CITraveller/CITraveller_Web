import { useState } from "react";
import TrustRow from "./TrustRow";
import Button from "./ui/Button";
import { apiFetch } from "../services/apiClient";

function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setMessage("");
    try {
      const response = await apiFetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage("Subscribed successfully! ✅");
        setEmail("");
      } else {
        setMessage(data.message || "Something went wrong ❌");
      }
    } catch (error) {
      console.error("Newsletter error:", error);
      setMessage("Failed to subscribe. Please try again later. ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container footer-newsletter">
        <div>
          {/* TODO(owner-confirm): Verify "Up to 50% OFF!" claim vs live 5-15% discounts in docs/open-questions.md */}
          <h3>Unlock Exclusive Travel Deals - Up to 50% OFF!</h3>
          <p>Subscribe for handpicked deals, travel tips, and exclusive savings on top destinations.</p>
        </div>
        <div className="newsletter-form-wrap">
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              aria-label="Email address for travel deals newsletter"
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading}>
              {loading ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
          {message && <p className="newsletter-message">{message}</p>}
          <p className="newsletter-note">
            By submitting this form, I agree to the CITraveller <a href="/terms-and-conditions">T &amp; Cs</a> and{" "}
            <a href="/privacy-policy">Privacy Policy</a>.
          </p>
        </div>
      </div>

      <TrustRow />

      <div className="container footer-links">
        <div style={{display:"flex", flexWrap:"wrap", gap:"16px 32px"}}>
          <a href="/">Home</a>
          <a href="/tours">Tours</a>
          <a href="/domestic-destinations">Domestic Tours</a>
          <a href="/international-destinations">International Tours</a>
          <a href="/group-tours">Group Tours</a>
          <a href="/guides">Travel Guides</a>
          <a href="/guides/kerala-trip-cost-from-pune-mumbai">Kerala Trip Cost</a>
          <a href="/guides/best-time-to-visit-bali-from-india">Best Time for Bali</a>
          <a href="/guides/manali-kasol-trip-cost-and-itinerary-guide">Manali &amp; Kasol Guide</a>
          <a href="/blogs">Blogs</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-and-conditions">Terms &amp; Conditions</a>
        </div>
        <div>
          <h4>Follow Us</h4>
          <div className="social-row">
            <a href="https://www.facebook.com/CITraveller/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="https://www.instagram.com/citravellerglobe/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social-icon-svg">
              <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/celebrate-india-traveller" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="social-icon-svg">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                <rect x="2" y="9" width="4" height="12"/>
                <circle cx="4" cy="4" r="2"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          Copyright © CITraveller. All Rights Reserved. - Designed & developed by{" "}
          <a href="https://www.ekovits.com" target="_blank" rel="noopener noreferrer">
            Ekovits Consulting LLP.
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
