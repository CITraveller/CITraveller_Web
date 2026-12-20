import { BRAND_FACTS } from "../constants/brand";

function TrustRow() {
  return (
    <div className="container footer-trust">
      <span>
        <span className="trust-icon" aria-hidden="true">{"\u2B50"}</span>
        Best Reviews
      </span>
      <span>
        <span className="trust-icon" aria-hidden="true">{"\u2713"}</span>
        Verified &amp; Secured Hotels
      </span>
      <span>
        <span className="trust-icon" aria-hidden="true">{"\u{1F3C6}"}</span>
        {BRAND_FACTS.yearsExperienceLabel}
      </span>
    </div>
  );
}

export default TrustRow;
