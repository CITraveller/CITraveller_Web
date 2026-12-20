import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { promoService } from "../../services/promoService";
import PromoPageRenderer from "./PromoPageRenderer";

export default function DynamicPromoPage() {
  const { slug } = useParams();
  const [promo, setPromo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    promoService
      .getBySlug(slug)
      .then((data) => {
        if (active) setPromo(data);
      })
      .catch(() => {
        if (active) setError("This promo page is not available.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return <div className="package-loading">Loading promo…</div>;
  }

  if (error || !promo) {
    return (
      <div className="dest-page-state error" style={{ padding: "80px 24px", textAlign: "center" }}>
        <p>{error || "Promo not found."}</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  return <PromoPageRenderer promo={promo} />;
}
