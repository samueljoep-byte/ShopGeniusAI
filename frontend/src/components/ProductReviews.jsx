
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import reviewService from "../services/reviewService";

function ProductReviews({ productId }) {
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const result = await reviewService.getProductReviews(productId);

      setReviews(result.data.reviews || []);
      setAverageRating(result.data.averageRating || 0);
      setTotalReviews(result.data.totalReviews || 0);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    let cancelled = false;

    async function fetchReviews() {
      try {
        const result =
          await reviewService.getProductReviews(productId);

        if (cancelled) return;

        setReviews(result.data.reviews || []);
        setAverageRating(result.data.averageRating || 0);
        setTotalReviews(result.data.totalReviews || 0);
        setMessage("");
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error.response?.data?.message ||
              "Unable to load reviews."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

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
      return;
    }

    if (!title.trim() || !comment.trim()) {
      setMessage("Please enter a review title and comment.");
      return;
    }

    try {
      setSubmitting(true);

      await reviewService.createReview({
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });

      setTitle("");
      setComment("");
      setRating(5);

      setMessage("Review submitted successfully!");

      await loadReviews();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="mt-10">
        <h2 className="text-2xl font-bold">
          Customer Reviews
        </h2>
        <p className="mt-4 text-gray-500">
          Loading reviews...
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 space-y-8">
      <div>
        <h2 className="text-2xl font-bold">
          Customer Reviews
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-3xl font-bold text-indigo-600">
            {Number(averageRating).toFixed(1)}
          </span>

          <span className="text-yellow-500">
            {"★".repeat(
              Math.max(
                0,
                Math.min(5, Math.round(averageRating))
              )
            )}
          </span>

          <span className="text-sm text-gray-500">
            ({totalReviews} reviews)
          </span>
        </div>
      </div>

      {message && (
        <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
          {message}
        </p>
      )}

      <div className="space-y-5">
        {reviews.length === 0 ? (
          <p className="text-gray-500">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((review) => (
            <article
              key={review._id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-900">
                  {review.title}
                </h3>

                <span className="text-yellow-500">
                  {"★".repeat(
                    Math.max(
                      0,
                      Math.min(5, Number(review.rating) || 0)
                    )
                  )}
                </span>
              </div>

              <p className="mt-3 text-gray-600">
                {review.comment}
              </p>

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-gray-500">
                <span>
                  By{" "}
                  {review.user?.name ||
                    review.userName ||
                    "Customer"}
                </span>

                {review.createdAt && (
                  <span>
                    {new Date(
                      review.createdAt
                    ).toLocaleDateString("en-IN")}
                  </span>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="text-xl font-bold">
          Write a Review
        </h3>

        {!user ? (
          <p className="mt-3 text-gray-500">
            Please log in to write a review.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-5"
          >
            <div>
              <label
                htmlFor="review-rating"
                className="mb-2 block font-medium"
              >
                Your Rating
              </label>

              <select
                id="review-rating"
                value={rating}
                onChange={(event) =>
                  setRating(Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-300 p-3"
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
                className="mb-2 block font-medium"
              >
                Review Title
              </label>

              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder="Write a short review title"
                maxLength={100}
                required
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-2 block font-medium"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                placeholder="Share your experience with this product"
                rows={4}
                maxLength={2000}
                required
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default ProductReviews;

