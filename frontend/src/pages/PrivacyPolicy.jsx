import { Shield, Database, Settings, Lock, User, Mail } from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";

const sections = [
  {
    icon: Shield,
    title: "Introduction",
    color: "#10b981",
    bg: "#d1fae5",
    content: "CITraveller is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our website or services. We believe in full transparency about how your data is handled.",
    points: [
      "We only collect information that is necessary to serve you.",
      "Your data is never sold or rented to third parties.",
      "You have full rights over your personal information.",
      "This policy applies to all CITraveller digital services.",
    ],
  },
  {
    icon: Database,
    title: "Data Collection",
    color: "#f59e0b",
    bg: "#fef3c7",
    content: "We collect information you provide directly to us when you make a booking, submit an inquiry, or use our services.",
    points: [
      "Personal details: name, email address, and phone number.",
      "Travel preferences and special requirements you share with us.",
      "Payment-related information (processed securely via our payment partners).",
      "Browsing data via cookies to improve our website experience.",
    ],
  },
  {
    icon: Settings,
    title: "Data Usage",
    color: "#8b5cf6",
    bg: "#ede9fe",
    content: "The information we collect is used solely to provide and improve our travel services.",
    points: [
      "To process bookings and send confirmation details.",
      "To respond to your inquiries and provide dedicated customer support.",
      "To send promotional offers and travel updates (with your consent only).",
      "To analyze usage patterns and improve our website and services.",
    ],
  },
  {
    icon: Lock,
    title: "Data Security",
    color: "#ef4444",
    bg: "#fee2e2",
    content: "We take the security of your personal information seriously and implement appropriate technical and organizational measures.",
    points: [
      "SSL encryption is used across all data transmissions on our platform.",
      "Access to personal data is restricted to authorized personnel only.",
      "We regularly review and update our security practices.",
      "In the event of a data breach, we will notify affected users promptly.",
    ],
  },
  {
    icon: User,
    title: "Your Rights",
    color: "#0ea5e9",
    bg: "#e0f2fe",
    content: "You have clear rights regarding your personal data. We are committed to honoring these rights promptly and transparently.",
    points: [
      "Right to access: request a copy of your personal data we hold.",
      "Right to correction: update or correct inaccurate information.",
      "Right to deletion: request that your data be permanently deleted.",
      "Right to opt-out: unsubscribe from marketing communications at any time.",
    ],
  },
  {
    icon: Mail,
    title: "Contact & Changes",
    color: "#f97316",
    bg: "#ffedd5",
    content: "We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date.",
    points: [
      "For privacy-related queries, contact us at info@citraveller.com.",
      "We will notify users of material changes via email where possible.",
      "Third-party links on our site are subject to their own privacy policies.",
      "Continued use of our services after updates implies acceptance of changes.",
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <div style={{ background: "#fff" }}>
      <SeoHead
        title="Privacy Policy | CITraveller"
        description="Read CITraveller's privacy policy to understand how we collect, store, and use your personal data when you use our travel services."
        path="/privacy-policy"
        schema={[breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy-policy" }])]}
      />

      {/* HERO */}
      <section style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)",
        color: "#fff",
        padding: "clamp(64px, 9vw, 108px) 16px clamp(48px, 7vw, 84px)",
        textAlign: "center",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "-80px", left: "-80px", width: "360px", height: "360px",
          borderRadius: "50%", background: "radial-gradient(circle, rgba(255,165,0,0.10), transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{ position: "relative", maxWidth: "620px", margin: "0 auto" }}>
          <span style={{
            display: "inline-block", marginBottom: "16px",
            padding: "6px 16px", borderRadius: "999px",
            background: "rgba(255,165,0,0.15)", border: "1px solid rgba(255,165,0,0.3)",
            color: "#FFA500", fontSize: "12px", fontWeight: "700",
            letterSpacing: "3px", textTransform: "uppercase",
          }}>Legal</span>
          <h1 style={{ margin: "0 0 16px", fontSize: "clamp(32px, 4.5vw, 52px)", fontWeight: "800", lineHeight: "1.1" }}>
            Privacy{" "}
            <span style={{ background: "linear-gradient(135deg, #FFD700, #FFA500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Policy
            </span>
          </h1>
          <p style={{ margin: "0 auto", maxWidth: "480px", fontSize: "16px", color: "rgba(255,255,255,0.65)", lineHeight: "1.7" }}>
            We value your trust. Here's exactly how we handle your personal information. Last updated: May 2026.
          </p>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section style={{ background: "#f8fafc", padding: "clamp(28px, 4vw, 44px) 16px" }}>
        <div style={{
          maxWidth: "900px", margin: "0 auto",
          display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "16px",
        }}>
          {[
            { label: "No Data Selling", color: "#10b981" },
            { label: "SSL Encrypted", color: "#0ea5e9" },
            { label: "Your Data, Your Rights", color: "#8b5cf6" },
            { label: "Full Transparency", color: "#f59e0b" },
          ].map(({ label, color }) => (
            <div key={label} style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 18px", borderRadius: "999px",
              background: "#fff", border: "1px solid #e2e8f0",
              fontSize: "14px", fontWeight: "600", color: "#0f172a",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: color, flexShrink: 0 }} />
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* SECTIONS */}
      <section style={{ padding: "clamp(48px, 7vw, 96px) 16px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
            {sections.map(({ icon: Icon, title, color, bg, content, points }) => (
              <div key={title} style={{
                padding: "28px 24px", borderRadius: "20px",
                background: "#fff", border: "1px solid #e2e8f0",
                boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.09)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.05)"; }}
              >
                <div style={{
                  width: "50px", height: "50px", borderRadius: "14px",
                  background: bg, display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: "18px",
                }}>
                  <Icon size={22} color={color} />
                </div>
                <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
                  {title}
                </h2>
                <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#64748b", lineHeight: "1.7" }}>
                  {content}
                </p>
                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {points.map((point, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                      <span style={{
                        marginTop: "6px", flexShrink: 0,
                        width: "6px", height: "6px", borderRadius: "50%", background: color,
                      }} />
                      <span style={{ fontSize: "13px", color: "#475569", lineHeight: "1.6" }}>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Contact note */}
          <div style={{
            marginTop: "48px", padding: "32px",
            borderRadius: "20px",
            background: "linear-gradient(135deg, #0f172a, #1e293b)",
            color: "#fff", textAlign: "center",
          }}>
            <Shield size={36} color="#FFA500" style={{ marginBottom: "16px" }} />
            <h3 style={{ margin: "0 0 12px", fontSize: "22px", fontWeight: "700" }}>
              Your Privacy Matters to Us
            </h3>
            <p style={{ margin: "0 auto 24px", maxWidth: "500px", color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: "1.7" }}>
              Have a privacy concern or request? Our team is here to help. Reach out and we'll respond within 48 hours.
            </p>
            <a
              href="mailto:info@citraveller.com"
              style={{
                display: "inline-flex", alignItems: "center", gap: "8px",
                padding: "14px 28px", borderRadius: "12px",
                background: "linear-gradient(135deg, #FFD700, #FFA500)",
                color: "#000", fontWeight: "700", fontSize: "15px",
                textDecoration: "none",
              }}
            >
              <Mail size={18} />
              Contact Privacy Team
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
