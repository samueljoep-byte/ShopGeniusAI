import { Link } from "react-router-dom";
import { useWishlist } from "../hooks/useWishlist";
import ProductImage from "../components/ProductImage";

function WishlistPage() {
  const {
    wishlist,
    loading,
    removeFromWishlist,
    clearWishlist
  } = useWishlist();

  if (loading) {
    return <p className="p-8 text-center">Loading wishlist...</p>;
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">My Wishlist ❤️</h1>

      {wishlist.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow">
          <p className="mb-4">Your wishlist is empty.</p>
          <Link
            to="/products"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((product) => (
              <article
                key={product._id}
                className="rounded-xl bg-white p-4 shadow"
              >
                <Link to={`/products/${product._id}`}>
                  <ProductImage
  src={product.image}
  alt={product.name}
  className="h-44 w-full rounded-lg object-cover"
/>
                  <h2 className="mt-3 font-semibold">{product.name}</h2>
                  <p className="mt-2 font-bold text-indigo-600">
                    ₹{product.price}
                  </p>
                </Link>

                <button
                  onClick={() => removeFromWishlist(product._id)}
                  className="mt-3 w-full rounded-lg border border-red-500 py-2 text-red-600"
                >
                  Remove
                </button>
              </article>
            ))}
          </div>

          <button
            onClick={clearWishlist}
            className="rounded-lg bg-red-600 px-5 py-2 text-white"
          >
            Clear Wishlist
          </button>
        </>
      )}
    </main>
  );
}

export default WishlistPage;

