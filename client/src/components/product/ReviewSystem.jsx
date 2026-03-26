import ReviewForm from "../ReviewForm";
import ReviewList from "../ReviewList";
import RatingStars from "./RatingStars";

const ReviewSystem = ({
  averageRating,
  reviewCount,
  reviews,
  isSubmitting,
  onSubmit,
}) => (
  <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
    <div className="card-strong h-fit p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
        Review summary
      </p>
      <p className="mt-4 text-[2.5rem] font-display sm:text-[3.25rem]">{Number(averageRating || 0).toFixed(1)}</p>
      <RatingStars className="mt-3" reviewCount={reviewCount} size="lg" value={averageRating} />
      <p className="mt-4 text-sm leading-7 muted">
        One review per customer keeps the signal clean. Product ratings are
        recalculated automatically after every new submission.
      </p>

      <div className="mt-5 border-t pt-5" style={{ borderColor: "var(--border)" }}>
        <h2 className="text-xl font-display sm:text-2xl">Add your review</h2>
        <p className="mt-2 text-sm muted">
          Share how it fits, feels, and holds up in everyday wear.
        </p>
        <div className="mt-4">
          <ReviewForm isSubmitting={isSubmitting} onSubmit={onSubmit} />
        </div>
      </div>
    </div>

    <div className="space-y-3.5">
      <div>
        <h2 className="section-title">Customer reviews</h2>
        <p className="mt-2 text-sm muted">
          Recent feedback from verified shoppers.
        </p>
      </div>
      <ReviewList reviews={reviews} />
    </div>
  </section>
);

export default ReviewSystem;
