import ProductImage from "./ProductImage";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const productId = product._id || product.id;
  const saved = isInWishlist(productId);
  const comparing = isInCompare(productId);

  function handleCompare() {
    if (comparing) {
      removeFromCompare(productId);
      return;
    }
    const result = addToCompare(product);
    if (!result.ok) {
      alert(result.reason === "limit" ? "You can compare up to 4 products. Remove one to add another." : "This product is already in comparison.");
    }
  }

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
      if (saved) await removeFromWishlist(productId);
      else await addToWishlist(product);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        onClick={handleWishlist}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2 text-xl shadow-md transition hover:scale-110"
      >
        {saved ? "❤️" : "🤍"}
      </button>

      <Link to={`/products/${productId}`} className="flex flex-1 flex-col">
        <div className="flex h-64 w-full items-center justify-center overflow-hidden bg-slate-50 p-5 sm:h-72">
          <ProductImage
            src={product.image}
            alt={product.name}
            category={product.category}
            className="h-full w-full object-contain object-center"
          />
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {product.category}
          </p>
          <h2 className="mt-2 line-clamp-2 min-h-12 font-semibold leading-6 text-slate-900">
            {product.name}
          </h2>
          <p className="mt-3 font-bold text-indigo-600">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-slate-500">⭐ {product.rating || 0}/5</p>
        </div>
      </Link>

      <div className="grid grid-cols-[1fr_auto] gap-2 px-4 pb-4">
        <button
          onClick={handleAddToCart}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Add to Cart
        </button>
        <button
          type="button"
          onClick={handleCompare}
          aria-label={comparing ? "Remove from comparison" : "Add to comparison"}
          className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${comparing ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-300 text-slate-600 hover:border-indigo-400 hover:text-indigo-700"}`}
        >
          {comparing ? "✓ Compare" : "⇄ Compare"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
