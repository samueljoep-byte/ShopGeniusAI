
import { useState } from "react";
import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useCompare } from "../context/useCompare";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const {
    addToCompare,
    removeFromCompare,
    isCompared,
    maxCompare = 4,
  } = useCompare();

  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  const productId = product?._id || product?.id;
  const saved = isInWishlist(productId);
  const compared = isCompared(productId);
  const stock = Number(product?.stock);
  const outOfStock = Number.isFinite(stock) && stock <= 0;

  const price = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(product?.price) || 0);

  async function handleAddToCart() {
    if (cartLoading || outOfStock) return;

    setCartLoading(true);
    setFeedback("");

    try {
      await addToCart(product);
      setFeedback("Product added to your cart.");
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
        error.message ||
        "Unable to add this product to your cart."
      );
    } finally {
      setCartLoading(false);
    }
  }

  async function handleWishlist() {
    if (wishlistLoading) return;

    setWishlistLoading(true);
    setFeedback("");

    try {
      if (saved) {
        await removeFromWishlist(productId);
        setFeedback("Removed from your wishlist.");
      } else {
        await addToWishlist(product);
        setFeedback("Added to your wishlist.");
      }
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
        error.message ||
        "Unable to update your wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  }

  function handleCompare() {
    setFeedback("");

    if (compared) {
      removeFromCompare(productId);
      setFeedback("Removed from comparison.");
      return;
    }

    const result = addToCompare(product);
    const added = result === true || result?.ok === true;

    if (added) {
      setFeedback("Product added to comparison.");
    } else {
      setFeedback(
        result?.reason === "limit"
          ? `You can compare up to ${maxCompare} products.`
          : "Unable to add this product to comparison."
      );
    }
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        onClick={handleWishlist}
        disabled={wishlistLoading}
        aria-label={
          saved ? "Remove from wishlist" : "Add to wishlist"
        }
        aria-pressed={saved}
        className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl shadow-md transition hover:scale-110 disabled:cursor-wait disabled:opacity-60"
      >
        <span className={saved ? "text-rose-600" : "text-slate-500"}>
          {saved ? "♥" : "♡"}
        </span>
      </button>

      <Link
        to={`/products/${productId}`}
        className="block"
        aria-label={`View ${product?.name || "product"} details`}
      >
        <div className="flex h-56 items-center justify-center overflow-hidden bg-slate-50">
          <ProductImage
            src={product?.image || product?.images?.[0]}
            alt={product?.name || "Product image"}
            category={product?.category}
            className="h-full w-full object-contain p-5 transition duration-300 group-hover:scale-105"
          />
        </div>

        <div className="p-4 pb-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {product?.category || "General"}
          </p>

          <h2 className="mt-2 min-h-12 line-clamp-2 font-semibold text-slate-900">
            {product?.name || "Unnamed product"}
          </h2>

          <p className="mt-3 text-xl font-bold text-indigo-700">
            {price}
          </p>

          <p
            className={`mt-2 text-sm font-medium ${
              outOfStock ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {outOfStock
              ? "Out of stock"
              : Number.isFinite(stock)
                ? "In stock"
                : "Check availability"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            ⭐ {product?.rating || 0}/5
          </p>
        </div>
      </Link>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="mx-4 mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
        >
          {feedback}
        </p>
      )}

      <div className="mt-auto grid grid-cols-2 gap-2 p-4 pt-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || cartLoading}
          aria-busy={cartLoading}
          className="rounded-lg bg-indigo-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cartLoading
            ? "Adding..."
            : outOfStock
              ? "Unavailable"
              : "Add to Cart"}
        </button>

        <button
          type="button"
          onClick={handleCompare}
          aria-pressed={compared}
          className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
            compared
              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
              : "border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
          }`}
        >
          {compared ? "✓ Added" : "⇄ Compare"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
