
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import reviewService from "../services/reviewService";

function StarRating({ value = 0, size = "text-lg" }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));

  return (
    <span
      className={`${size} tracking-wider text-amber-400`}
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(Math.round(rating))}
      <span className="text-slate-200">
        {"★".repeat(5 - Math.round(rating))}
      </span>
    </span>
  );
}

function ProductReviews({ productId }) {
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const result = await reviewService.getProductReviews(productId);
      const data = result?.data?.data || result?.data || result;

      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
      setAverageRating(Number(data?.averageRating) || 0);
      setTotalReviews(Number(data?.totalReviews) || 0);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load reviews."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      try {
        const result = await reviewService.getProductReviews(productId);
        const data = result?.data?.data || result?.data || result;

        if (cancelled) return;

        setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
        setAverageRating(Number(data?.averageRating) || 0);
        setTotalReviews(Number(data?.totalReviews) || 0);
        setMessage("");
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error.response?.data?.message || "Unable to load reviews."
          );
          setMessageType("error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please log in to submit a review.");
      setMessageType("error");
      return;
    }

    if (!title.trim() || !comment.trim()) {
      setMessage("Please enter a review title and comment.");
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      await reviewService.createReview({
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim()
      });

      setTitle("");
      setComment("");
      setRating(5);

      await loadReviews();

      setMessage("Your review has been submitted successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit your review."
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-14 space-y-8">
      {/* Section heading */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
          Customer feedback
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Customer Reviews
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Honest experiences and feedback from our customers.
        </p>
      </div>

      {/* Rating summary */}
      <div className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:grid-cols-[180px_1fr] sm:items-center">
        <div className="text-center sm:border-r sm:border-slate-100 sm:pr-6">
          <p className="text-5xl font-extrabold text-slate-900">
            {averageRating.toFixed(1)}
          </p>
          <div className="mt-2">
            <StarRating value={averageRating} size="text-xl" />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">
            Overall customer satisfaction
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Customer ratings help other shoppers make informed purchasing
            decisions.
          </p>
        </div>
      </div>

      {/* Feedback message */}
      {message && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-sm ${
            messageType === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-indigo-200 bg-indigo-50 text-indigo-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Review list */}
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-slate-900">
            Recent Reviews
          </h3>
          <span className="text-sm text-slate-500">
            {totalReviews} total
          </span>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
            <div className="text-4xl">⭐</div>
            <h3 className="mt-4 font-bold text-slate-900">
              No reviews yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Be the first customer to share your experience.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <article
              key={review._id}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900">
                    {review.title || "Customer Review"}
                  </h4>
                  <div className="mt-2">
                    <StarRating value={review.rating} />
                  </div>
                </div>

                {review.createdAt && (
                  <span className="text-xs text-slate-400">
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    })}
                  </span>
                )}
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                {review.comment}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-slate-800">
                  {review.user?.name || review.userName || "Customer"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Customer feedback
                </p>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Write a review */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
          Share your experience
        </p>
        <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
          Write a Review
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Tell other customers what you think about this product.
        </p>

        {!user ? (
          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-600">
              Please log in to share your product review.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="review-rating"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Your Rating
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="review-title"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Review Title
              </label>
              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Summarize your experience"
                maxLength={100}
                required
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Your Review
              </label>
              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Share details about product quality, features and your experience..."
                rows={5}
                maxLength={2000}
                required
                className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {comment.length}/2000 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting Review..." : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
