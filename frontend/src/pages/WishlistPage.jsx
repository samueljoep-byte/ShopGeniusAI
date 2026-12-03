import { useState } from "react";
import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useWishlist } from "../context/WishlistContext";

function WishlistPage() {
  const {
    wishlist,
    loading,
    loadError,
    refreshWishlist,
    removeFromWishlist,
    clearWishlist
  } = useWishlist();

  const [busyProductId, setBusyProductId] = useState("");
  const [clearing, setClearing] = useState(false);
  const [actionError, setActionError] = useState("");

  async function handleRemove(productId) {
    setBusyProductId(productId);
    setActionError("");

    try {
      await removeFromWishlist(productId);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
        error.message ||
        "Could not remove this product. Please try again."
      );
    } finally {
      setBusyProductId("");
    }
  }

  async function handleClear() {
    setClearing(true);
    setActionError("");

    try {
      await clearWishlist();
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
        error.message ||
        "Could not clear your wishlist. Please try again."
      );
    } finally {
      setClearing(false);
    }
  }

  async function handleRetry() {
    try {
      await refreshWishlist();
    } catch {
      // The provider exposes the readable error in loadError.
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-slate-600">Loading your wishlist...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Your favourites
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            My Wishlist <span aria-hidden="true">❤️</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {wishlist.length} {wishlist.length === 1 ? "product" : "products"} saved
          </p>
        </div>

        {wishlist.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            disabled={clearing}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {clearing ? "Clearing..." : "Clear wishlist"}
          </button>
        )}
      </div>

      {(actionError || loadError) && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{actionError || loadError}</p>
          {loadError && (
            <button
              type="button"
              onClick={handleRetry}
              className="mt-3 rounded-md bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {!loadError && wishlist.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-3xl">
            🤍
          </div>
          <h2 className="mt-5 text-xl font-semibold text-slate-900">
            Your wishlist is waiting
          </h2>
          <p className="mx-auto mt-2 max-w-md text-slate-500">
            Save products you like and they’ll be collected here for you.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            Explore products
          </Link>
        </section>
      ) : wishlist.length > 0 ? (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((product) => {
            const productId = String(product._id || product.id);

            return (
              <article
                key={productId}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link
                  to={`/products/${productId}`}
                  className="flex flex-1 flex-col"
                >
                  <div className="flex h-60 items-center justify-center overflow-hidden bg-slate-50 p-5">
                    <ProductImage
                      src={product.image}
                      alt={product.name || "Saved product"}
                      category={product.category}
                      className="h-full w-full object-contain object-center"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {product.category || "Product"}
                    </p>
                    <h2 className="mt-2 line-clamp-2 min-h-12 font-semibold text-slate-900">
                      {product.name || "Product"}
                    </h2>
                    <p className="mt-3 font-bold text-indigo-600">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => handleRemove(productId)}
                    disabled={busyProductId === productId}
                    className="w-full rounded-lg border border-red-200 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busyProductId === productId ? "Removing..." : "Remove from wishlist"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}
    </main>
  );
}

export default WishlistPage;
