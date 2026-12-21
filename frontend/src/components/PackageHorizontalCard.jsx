import { Link } from "react-router-dom";
import { FaCalendarAlt, FaMapMarkerAlt, FaPhoneAlt, FaTag, FaUserFriends } from "react-icons/fa";
import Button from "./ui/Button";
import { uploadUrl } from "../utils/imageUrl";

function PackageHorizontalCard({ pkg, index = 0, onGetQuote }) {
  const packageTypes = pkg.package_type
    ? pkg.package_type
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];
  const price = parseInt(pkg.price);
  const displayPrice =
    pkg.discount > 0 ? parseInt(pkg.price * (1 - pkg.discount / 100)) : price;
  const destination = pkg.destination_name || pkg.destination;
  const imgSrc = uploadUrl(pkg.image);
  const packageHref = `/package/${pkg.slug || pkg.id}`;

  return (
    <div className="pkg-card-hz">
      <Link to={packageHref} className="pkg-img-pane" aria-label={pkg.title || "View tour package"}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={pkg.title || "Tour package"}
            width="400"
            height="280"
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {pkg.discount > 0 && <div className="pkg-discount">{pkg.discount}% Off</div>}
      </Link>

      <div className="pkg-details">
        <div className="pkg-tag-row">
          {index === 0 && <span className="p-tag t-best">Best Seller</span>}
          {packageTypes.length > 0 ? (
            packageTypes.map((packageType) => (
              <span className="p-tag t-cat" key={packageType}>
                {packageType}
              </span>
            ))
          ) : (
            <span className="p-tag t-cat">Tour</span>
          )}
        </div>

        <Link to={packageHref} className="pkg-title-hz" style={{ textDecoration: "none", display: "block" }}>
          {pkg.title}
        </Link>

        <div className="pkg-rating-hz">
          {pkg.review_count > 0 ? (
            <>
              <span className="rating-num">{parseFloat(pkg.calculated_rating).toFixed(1)}</span>
              <span className="star">★</span>
              <span className="review-count">({pkg.review_count} Reviews) </span>
            </>
          ) : null}
          <span className="loc">{destination}</span>
        </div>

        <div className="pkg-info-grid">
          <div className="pkg-info-item">
            <label>DURATION</label>
            <p>{pkg.days} days / {pkg.nights} nights</p>
          </div>
          <div className="pkg-info-item">
            <label>DESTINATION</label>
            <p>{destination}</p>
          </div>
          <div className="pkg-info-item">
            <label>BEST FOR</label>
            <p>{pkg.package_type || "All"}</p>
          </div>
          <div className="pkg-info-item">
            <label>GROUP SIZE</label>
            <p>{pkg.max_travelers ? `${pkg.max_travelers}` : "Flexible"}</p>
          </div>
        </div>

        <div className="pkg-bottom-icons">
          <span><FaCalendarAlt /> {pkg.days} days / {pkg.nights} nights</span>
          <span>
            <FaUserFriends />{" "}
            {pkg.max_travelers ? `Up to ${pkg.max_travelers} travellers` : "Flexible group size"}
          </span>
          <span><FaMapMarkerAlt /> {destination}</span>
        </div>
      </div>

      <div className="pkg-price-pane">
        <div className="pkg-price-from">
          {pkg.discount > 0 ? (
            <>From <del>₹{price.toLocaleString("en-IN")}</del></>
          ) : null}
        </div>
        <div className="pkg-price-main">₹{displayPrice.toLocaleString("en-IN")}</div>
        <div className="pkg-price-per">per person</div>
        <div className="pkg-price-flex"><FaTag /> Flexible pricing</div>
        <div className="trip-card-actions">
          <Button
            className="trip-card-callback-btn"
            onClick={() => onGetQuote(pkg)}
          >
            Get a Callback
          </Button>
          <a
            href="tel:+917030306620"
            className="trip-card-call-btn"
            aria-label={`Call about ${pkg.title || "this tour package"}`}
          >
            <FaPhoneAlt aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default PackageHorizontalCard;
