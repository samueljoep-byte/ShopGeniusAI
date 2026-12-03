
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
    isInWishlist
  } = useWishlist();

  const { addToCompare, isCompared } = useCompare();

  const [compareMessage, setCompareMessage] = useState("");

  const productId = product._id || product.id;
  const saved = isInWishlist(productId);
  const compared = isCompared(productId);

  async function handleAddToCart() {
    try {
      await addToCart(product);
      alert("Product added to cart!");
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  }

  async function handleWishlist() {
    try {
      if (saved) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(product);
      }
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  }

  function handleCompare() {
    if (compared) {
      setCompareMessage("Already added to comparison.");
      return;
    }

    const added = addToCompare(product);

    setCompareMessage(
      added
        ? "Product added to comparison!"
        : "You can compare a maximum of 3 products."
    );
  }

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={
          saved ? "Remove from wishlist" : "Add to wishlist"
        }
        className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-md transition hover:scale-110"
      >
        {saved ? "❤️" : "🤍"}
      </button>

      <Link to={`/products/${productId}`} className="block">
        <div className="overflow-hidden bg-slate-50">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-56 w-full object-contain p-4 transition duration-300 group-hover:scale-105"
          />
        </div>

        <div className="p-4 pb-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {product.category || "General"}
          </p>

          <h2 className="mt-2 line-clamp-2 min-h-12 font-semibold text-slate-900">
            {product.name}
          </h2>

          <p className="mt-3 text-xl font-bold text-indigo-600">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {Number(product.stock) > 0
              ? "In Stock"
              : "Check availability"}
          </p>
        </div>
      </Link>

      {compareMessage && (
        <p
          role="status"
          className="px-4 pt-2 text-xs font-medium text-indigo-600"
        >
          {compareMessage}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 p-4 pt-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={Number(product.stock) <= 0}
          className="rounded-lg bg-indigo-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add to Cart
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
