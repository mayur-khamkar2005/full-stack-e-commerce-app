import { formatDate } from "../utils/formatters";
import RatingStars from "./product/RatingStars";

const ReviewList = ({ reviews }) => {
  if (!reviews.length) {
    return (
      <div className="rounded-3xl border border-dashed p-6 text-center muted" style={{ borderColor: "var(--border)" }}>
        No reviews yet. Be the first to share useful feedback.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <article key={review._id} className="card p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-display">{review.title || "Verified feedback"}</h3>
              <p className="mt-1 text-sm muted">
                {review.user?.name || "Anonymous"} | {formatDate(review.createdAt)}
              </p>
            </div>
            <RatingStars size="sm" value={review.rating} />
          </div>
          <p className="mt-4 text-sm leading-7 muted">{review.comment}</p>
        </article>
      ))}
    </div>
  );
};

export default ReviewList;
