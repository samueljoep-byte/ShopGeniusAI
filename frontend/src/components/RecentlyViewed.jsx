
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import recentlyViewedService from "../services/recentlyViewedService";
import ProductCard from "./ProductCard";

function RecentlyViewed() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRecentlyViewed() {
      if (!user) {
        setProducts([]);
        return;
      }

      setLoading(true);

      try {
        const response = await recentlyViewedService.getAll();

        if (active) {
          setProducts(response.data?.products || []);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRecentlyViewed();

    return () => {
      active = false;
    };
  }, [user]);

  async function clearHistory() {
    try {
      await recentlyViewedService.clear();
      setProducts([]);
    } catch {
      // Keep the current list visible if clearing fails.
    }
  }

  if (!user || (!loading && products.length === 0)) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Your activity
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            Recently viewed
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pick up where you left off.
          </p>
        </div>

        {products.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-300 hover:text-red-600"
          >
            Clear history
          </button>
        )}
      </div>

      {loading ? (
        <p className="rounded-xl bg-slate-50 p-6 text-slate-500">
          Loading your recently viewed products...
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {products.length > 4 && (
        <p className="mt-5 text-center text-sm text-slate-500">
          Showing your 4 most recent products.
        </p>
      )}

      <div className="mt-5 text-center">
        <Link
          to="/products"
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Explore more products →
        </Link>
      </div>
    </section>
  );
}

export default RecentlyViewed;