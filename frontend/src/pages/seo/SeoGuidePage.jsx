import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ChevronDown, Compass, MapPin } from "lucide-react";
import SeoHead from "../../seo/SeoHead";
import { breadcrumbSchema, faqSchema } from "../../seo/schema";
import { getSeoGuideBySlug, SEO_GUIDES } from "../../data/seoGuides";
import { packageService } from "../../services/packageService";
import { uploadUrl } from "../../utils/imageUrl";
import { normalizeDisplayCopy } from "../../constants/brand";

export default function SeoGuidePage() {
  const { slug } = useParams();
  const guide = getSeoGuideBySlug(slug);
  const [packages, setPackages] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (!guide?.packageQuery) return;
    packageService
      .listPaginated({ search: guide.packageQuery }, 1, 3)
      .then(({ data }) => setPackages(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => setPackages([]));
  }, [guide?.packageQuery]);

  if (!guide) {
    return (
      <section style={{ maxWidth: "760px", margin: "120px auto 80px", padding: "0 5%", textAlign: "center" }}>
        <SeoHead title="Travel Guide Not Found | CITraveller" canonical="/guides" robots="noindex, follow" />
        <h1>Travel Guide Not Found</h1>
        <p style={{ color: "#475569" }}>Browse our available destination and itinerary planning guides below.</p>
        <Link to="/guides" style={{ fontWeight: 700, color: "#0f172a", textDecoration: "underline" }}>
          View All Travel Guides →
        </Link>
      </section>
    );
  }

  const schemas = [
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Travel Guides", path: "/guides" },
      { name: guide.h1, path: `/guides/${guide.slug}` },
    ]),
    ...(guide.faqs?.length ? [faqSchema(guide.faqs)] : []),
  ].filter(Boolean);

  return (
    <article style={{ background: "#f8fafc", paddingBottom: "72px" }}>
      <SeoHead
        title={guide.title}
        description={guide.metaDescription}
        canonical={`/guides/${guide.slug}`}
        ogImage="/og-hero.jpg"
        ogImageAlt={`${guide.h1} — CITraveller`}
        schema={schemas}
      />

      {/* Hero Header */}
      <header
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          color: "#ffffff",
          padding: "104px 5% 44px",
        }}
      >
        <div style={{ maxWidth: "880px", margin: "0 auto" }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "14px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
            <Link to="/" style={{ color: "#cbd5e1" }}>Home</Link>
            <span>/</span>
            <Link to="/guides" style={{ color: "#cbd5e1" }}>Travel Guides</Link>
            <span>/</span>
            <span style={{ color: "#fbbf24" }}>{guide.destination}</span>
          </nav>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 12px",
              borderRadius: "999px",
              background: "rgba(251, 191, 36, 0.16)",
              color: "#fbbf24",
              fontSize: "12.5px",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            <Compass size={14} /> {guide.categoryLabel}
          </span>

          <h1 style={{ margin: "0 0 14px", fontSize: "clamp(28px, 4vw, 42px)", lineHeight: 1.15, color: "#fff" }}>
            {guide.h1}
          </h1>
          <p style={{ margin: 0, fontSize: "16.5px", lineHeight: 1.65, color: "#e2e8f0" }}>
            {guide.intro}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ maxWidth: "880px", margin: "36px auto 0", padding: "0 5%", display: "grid", gap: "28px" }}>
        {guide.costTable?.length ? (
          <section style={{ background: "#fff", borderRadius: "14px", padding: "22px", border: "1px solid #e2e8f0" }}>
            <h2 style={{ margin: "0 0 14px", fontSize: "22px", color: "#0f172a" }}>Estimated Cost Breakdown</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14.5px" }}>
                <thead>
                  <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                    <th style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>Expense Item</th>
                    <th style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>Budget (3-Star)</th>
                    <th style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>Comfort (4-Star / Boutique)</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.costTable.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 600, color: "#0f172a" }}>{row.item}</td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", color: "#334155" }}>{row.budget}</td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", color: "#334155" }}>{row.midRange}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {guide.sections.map((sec, idx) => (
          <section key={idx} style={{ background: "#fff", borderRadius: "14px", padding: "22px", border: "1px solid #e2e8f0" }}>
            <h2 style={{ margin: "0 0 10px", fontSize: "22px", color: "#0f172a" }}>{sec.heading}</h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p key={pIdx} style={{ margin: pIdx === 0 ? 0 : "12px 0 0", color: "#334155", fontSize: "15.5px", lineHeight: 1.7 }}>
                {p}
              </p>
            ))}
          </section>
        ))}

        {/* Matching Packages from CMS */}
        {packages.length > 0 ? (
          <section>
            <h2 style={{ margin: "0 0 14px", fontSize: "24px", color: "#0f172a" }}>
              Customizable {guide.destination} Packages
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
              {packages.map((pkg) => (
                <Link
                  key={pkg.id}
                  to={`/package/${pkg.slug || pkg.id}`}
                  style={{
                    background: "#fff",
                    borderRadius: "14px",
                    overflow: "hidden",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    flexDirection: "column",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  {pkg.image ? (
                    <img
                      src={uploadUrl(pkg.image)}
                      alt={normalizeDisplayCopy(pkg.title)}
                      width="400"
                      height="250"
                      loading="lazy"
                      style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover" }}
                    />
                  ) : null}
                  <div style={{ padding: "14px", display: "grid", gap: "6px" }}>
                    <strong style={{ fontSize: "16px", color: "#0f172a" }}>{normalizeDisplayCopy(pkg.title)}</strong>
                    <span style={{ fontSize: "13px", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <MapPin size={13} /> {pkg.days}D / {pkg.nights}N
                    </span>
                    <span style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      View Itinerary <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* FAQs with FAQPage Schema */}
        {guide.faqs?.length ? (
          <section>
            <h2 style={{ margin: "0 0 14px", fontSize: "24px", color: "#0f172a" }}>Frequently Asked Questions</h2>
            <div style={{ display: "grid", gap: "10px" }}>
              {guide.faqs.map((faq, idx) => (
                <div key={idx} style={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    aria-expanded={openFaq === idx}
                    style={{
                      width: "100%",
                      minHeight: "48px",
                      padding: "14px 16px",
                      background: "transparent",
                      border: "none",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontWeight: 700,
                      color: "#0f172a",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={18} style={{ transform: openFaq === idx ? "rotate(180deg)" : "none" }} />
                  </button>
                  {openFaq === idx ? (
                    <div style={{ padding: "0 16px 14px", color: "#475569", lineHeight: 1.65, fontSize: "14.5px" }}>
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Hub-to-Spoke Internal Linking */}
        <section style={{ background: "#0f172a", color: "#f8fafc", borderRadius: "14px", padding: "22px", display: "grid", gap: "14px" }}>
          <h2 style={{ margin: 0, fontSize: "20px", color: "#fff" }}>Continue Planning</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {[...(guide.relatedDestinations || []), ...(guide.relatedGuides || [])].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  minHeight: "44px",
                  padding: "0 16px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.1)",
                  color: "#fbbf24",
                  fontWeight: 600,
                  fontSize: "14px",
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
