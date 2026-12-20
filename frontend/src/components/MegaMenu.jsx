import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight } from "lucide-react";
import { uploadUrl } from "../utils/imageUrl";

const COPY = {
  domestic: {
    eyebrow: "Explore India",
    heading: "Explore Incredible Destinations Across India",
    subtitle: "From serene backwaters to majestic mountains, discover the diverse beauty of India.",
    viewAllHref: "/domestic-destinations",
    viewAllLabel: "View All Domestic Destinations",
  },
  international: {
    eyebrow: "Explore Abroad",
    heading: "Explore Incredible Destinations Across The World",
    subtitle: "From island escapes to iconic cities, discover the world beyond home.",
    viewAllHref: "/international-destinations",
    viewAllLabel: "View All International Destinations",
  },
};

function MegaMenu({ open, loading, destinations = [], kind = "domestic", onMouseEnter, onMouseLeave, onItemClick }) {
  if (!open) return null;

  const copy = COPY[kind] || COPY.domestic;

  return (
    <div className="mega-menu" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <div className="mega-menu-inner">
        <p className="mega-menu-eyebrow">{copy.eyebrow}</p>
        <h3 className="mega-menu-heading">{copy.heading}</h3>
        <p className="mega-menu-subtitle">{copy.subtitle}</p>

        {loading ? (
          <div className="mega-menu-loading">Loading destinations…</div>
        ) : (
          <div className="mega-menu-grid">
            {destinations.slice(0, 8).map((dest) => {
              const image = dest.image || uploadUrl(dest.image_url) || null;
              const slug = dest.slug || dest.id;
              return (
                <Link
                  key={slug}
                  to={`/destinations/${slug}`}
                  className="mega-menu-card"
                  onClick={onItemClick}
                >
                  {image ? (
                    <img src={image} alt={dest.name} />
                  ) : (
                    <div className="mega-menu-card-fallback" aria-hidden="true" />
                  )}
                  <span className="mega-menu-card-arrow" aria-hidden="true">
                    <ArrowUpRight size={14} />
                  </span>
                  <span className="mega-menu-card-label">
                    <MapPin size={13} />
                    {dest.name}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mega-menu-footer">
          <Link to={copy.viewAllHref} className="mega-menu-viewall" onClick={onItemClick}>
            {copy.viewAllLabel} <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default MegaMenu;
