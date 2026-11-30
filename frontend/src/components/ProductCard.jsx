import ProductImage from "./ProductImage";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist
  } = useWishlist();

  const productId = product._id || product.id;
  const saved = isInWishlist(productId);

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

  return (
    <article className="relative overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-lg">
      <button
        onClick={handleWishlist}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 z-10 rounded-full bg-white p-2 text-xl shadow"
      >
        {saved ? "❤️" : "🤍"}
      </button>

      <Link to={`/products/${productId}`}>
       <ProductImage
         src={product.image}
         alt={product.name}
         className="h-56 w-full object-cover"
       />

        <div className="p-4">
          <p className="text-sm text-gray-500">{product.category}</p>

          <h2 className="mt-1 font-semibold">
            {product.name}
          </h2>

          <p className="mt-2 font-bold text-indigo-600">
            ₹{product.price}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            ⭐ {product.rating || 0}/5
          </p>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <button
          onClick={handleAddToCart}
          className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
