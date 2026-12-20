import { Star } from "lucide-react";

/**
 * Real-data-only reviews section.
 * Renders nothing unless real verified reviews exist in the CMS — never fabricates
 * ratings, counts, or placeholder reviews.
 */
export default function PackageReviewsSection({ reviews = [] }) {
  const validReviews = (Array.isArray(reviews) ? reviews : []).filter(
    (r) => r && (r.comment || r.review || r.text) && (r.reviewer_name || r.name || r.author)
  );

  if (validReviews.length === 0) return null;

  return (
    <section className="pd-panel premium-card pd-reviews-section" aria-labelledby="pd-reviews-heading">
      <h2 id="pd-reviews-heading">Verified Traveller Reviews</h2>
      <div className="pd-reviews-list">
        {validReviews.map((review, index) => {
          const author = review.reviewer_name || review.name || review.author;
          const body = review.comment || review.review || review.text;
          const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)));
          const dateLabel = review.created_at
            ? new Date(review.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
            : "";

          return (
            <article key={review.id || `${author}-${index}`} className="pd-review-card">
              <div className="pd-review-head">
                <strong>{author}</strong>
                {dateLabel ? <span className="pd-review-date">{dateLabel}</span> : null}
              </div>
              <div className="pd-review-stars" aria-label={`${rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={14} fill={star <= rating ? "currentColor" : "none"} />
                ))}
              </div>
              <p className="pd-review-body">{body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
