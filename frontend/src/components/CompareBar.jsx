import { Link, useLocation } from "react-router-dom";
import { useCompare } from "../context/CompareContext";

export default function CompareBar() {
  const { compareItems, compareCount, removeFromCompare, clearCompare } = useCompare();
  const location = useLocation();

  if (!compareCount || location.pathname === "/compare") return null;

  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex -space-x-2">
            {compareItems.slice(0, 3).map((product) => (
              <div key={product._id || product.id} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-lg">
                📦
              </div>
            ))}
          </div>
          <div>
            <p className="font-semibold text-slate-900">Compare products</p>
            <p className="text-xs text-slate-500">{compareCount} of 4 selected</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearCompare} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Clear</button>
          <Link to="/compare" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700">
            Compare now ({compareCount})
          </Link>
        </div>
      </div>
    </aside>
  );
}
