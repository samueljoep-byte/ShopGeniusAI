
import { Link, useLocation } from "react-router-dom";
import ProductImage from "./ProductImage";
import { useCompare } from "../context/useCompare";

export default function CompareBar() {
  const {
    compareItems,
    compareCount,
    removeFromCompare,
    clearCompare,
  } = useCompare();

  const location = useLocation();

  if (!compareCount || location.pathname === "/compare") {
    return null;
  }

  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-2xl backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <div className="mr-2">
            <p className="font-semibold text-slate-900">
              Compare Products
            </p>
            <p className="text-xs text-slate-500">
              {compareCount} of 4 selected
            </p>
          </div>

          {compareItems.slice(0, 4).map((product) => {
            const id = product._id || product.id;

            return (
              <div
                key={id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name || "Product"}
                  className="h-10 w-10 rounded-lg object-contain"
                />

                <span className="max-w-24 truncate text-xs font-medium text-slate-700">
                  {product.name}
                </span>

                <button
                  type="button"
                  onClick={() => removeFromCompare(id)}
                  aria-label={`Remove ${product.name || "product"} from comparison`}
                  className="rounded-full px-2 py-1 text-slate-500 hover:bg-red-100 hover:text-red-600"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"
          >
            Clear
          </button>

          <Link
            to="/compare"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-700"
          >
            Compare Now ({compareCount})
          </Link>
        </div>
      </div>
    </aside>
  );
}
