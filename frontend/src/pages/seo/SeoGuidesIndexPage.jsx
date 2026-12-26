import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import SeoHead from "../../seo/SeoHead";
import { breadcrumbSchema } from "../../seo/schema";
import { SEO_GUIDES } from "../../data/seoGuides";
import { guideService } from "../../services/guideService";

export default function SeoGuidesIndexPage() {
  const [guides, setGuides] = useState(SEO_GUIDES);

  useEffect(() => {
    let active = true;
    guideService
      .list()
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setGuides(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section style={{ background: "#f8fafc", minHeight: "80vh", padding: "110px 5% 72px" }}>
      <SeoHead
        title="India & International Travel Planning Guides | CITraveller"
        description="Practical trip cost breakdowns, best-time-to-visit calendars, and day-by-day itineraries for Kerala, Bali, Himachal, and more."
        path="/guides"
        schema={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Travel Guides", path: "/guides" },
        ])}
      />
      <div style={{ maxWidth: "1080px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "0 0 12px", color: "#0f172a" }}>
          Travel Planning Guides &amp; Itineraries
        </h1>
        <p style={{ margin: "0 0 28px", color: "#475569", maxWidth: "680px", lineHeight: 1.65 }}>
          Honest trip cost breakdowns, seasonal weather guides, and route-tested itineraries crafted for Indian travellers.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "18px" }}>
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              to={`/guides/${guide.slug}`}
              style={{
                background: "#ffffff",
                borderRadius: "14px",
                padding: "22px",
                border: "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#d97706", fontSize: "12.5px", fontWeight: 700 }}>
                <Compass size={14} /> {guide.categoryLabel || guide.category || "Travel Guide"}
                {guide.destination || guide.destinationName ? ` • ${guide.destination || guide.destinationName}` : ""}
              </span>
              <h2 style={{ margin: 0, fontSize: "19px", lineHeight: 1.3, color: "#0f172a" }}>{guide.h1 || guide.title}</h2>
              <p style={{ margin: 0, fontSize: "14px", color: "#475569", lineHeight: 1.6, flexGrow: 1 }}>
                {guide.metaDescription}
              </p>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                Read Guide <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
