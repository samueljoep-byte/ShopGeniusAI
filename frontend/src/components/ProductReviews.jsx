
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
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

  const loadReviews = async () => {
    try {
      const result = await reviewService.getProductReviews(productId);
      setReviews(result.data.reviews);
      setAverageRating(result.data.averageRating);
      setTotalReviews(result.data.totalReviews);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await reviewService.createReview({
        productId,
        rating,
        title,
        comment,
      });

      setTitle("");
      setComment("");
      setRating(5);
      setMessage("Review submitted successfully!");
      await loadReviews();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to submit review.");
    }
  };

  if (loading) return <p>Loading reviews...</p>;

  return (
    <section className="mt-10 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Customer Reviews</h2>
        <p className="mt-2 text-gray-600">
          ⭐ {averageRating} / 5 ({totalReviews} reviews)
        </p>
      </div>

      {user && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border p-5">
          <h3 className="text-lg font-semibold">Write a Review</h3>

          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full rounded-lg border p-3"
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} Stars
              </option>
            ))}
          </select>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Review title"
            maxLength={100}
            required
            className="w-full rounded-lg border p-3"
          />

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            maxLength={1000}
            required
            rows={4}
            className="w-full rounded-lg border p-3"
          />

          <button
            type="submit"
            className="rounded-lg bg-black px-6 py-3 text-white"
          >
            Submit Review
          </button>
        </form>
      )}

      {message && <p role="status">{message}</p>}

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review this product.</p>
        ) : (
          reviews.map((review) => (
            <article key={review._id} className="rounded-xl border p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{review.title}</h3>
                <span>⭐ {review.rating}/5</span>
              </div>

              <p className="mt-2 text-gray-700">{review.comment}</p>

              <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-500">
                <span>{review.user?.name || "Customer"}</span>
                {review.isVerifiedPurchase && (
                  <span className="text-green-700">Verified Purchase</span>
                )}
                <span>
                  {new Date(review.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
