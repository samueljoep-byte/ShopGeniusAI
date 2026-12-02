import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useCompare } from "../context/CompareContext";

const formatPrice = (value) =>
  value == null || value === "" ? "—" : `₹${Number(value).toLocaleString("en-IN")}`;

export default function ComparePage() {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();

  if (!compareItems.length) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-20 text-center">
        <div className="text-6xl">⚖️</div>
        <h1 className="mt-5 text-3xl font-extrabold text-slate-900">Compare products</h1>
        <p className="mt-3 text-slate-500">Add up to four products to compare their prices and details side by side.</p>
        <Link to="/products" className="mt-7 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">Browse products</Link>
      </main>
    );
  }

  const rows = [
    ["Brand", (p) => p.brand],
    ["Category", (p) => p.category],
    ["Price", (p) => formatPrice(p.price)],
    ["Rating", (p) => p.rating == null ? "—" : `★ ${p.rating} / 5`],
    ["Availability", (p) => Number(p.stock) > 0 ? `In stock (${p.stock})` : "Out of stock"],
    ["Description", (p) => p.description],
    ["Specifications", (p) => {
      const specs = p.specifications || p.specs || {};
      if (typeof specs === "string") return specs;
      return Object.entries(specs).map(([key, value]) => `${key}: ${value}`).join(" · ");
    }]
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">ShopGenius AI</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Product comparison</h1>
          <p className="mt-2 text-slate-500">Compare up to four products before you decide.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/products" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Add products</Link>
          <button onClick={clearCompare} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Clear all</button>
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50">
              <th className="w-40 border-b border-slate-200 p-4 text-sm font-semibold text-slate-500">Compare</th>
              {compareItems.map((product) => (
                <th key={product._id || product.id} className="min-w-48 border-b border-l border-slate-200 p-4 align-top">
                  <div className="flex h-44 items-center justify-center rounded-xl bg-white p-3">
                    <ProductImage src={product.image} alt={product.name} category={product.category} className="h-full w-full object-contain" />
                  </div>
                  <p className="mt-3 line-clamp-2 min-h-12 font-bold text-slate-900">{product.name}</p>
                  <p className="mt-2 text-lg font-extrabold text-indigo-600">{formatPrice(product.price)}</p>
                  <button onClick={() => removeFromCompare(product._id || product.id)} className="mt-3 text-xs font-semibold text-red-600 hover:underline">Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, getValue]) => (
              <tr key={label} className="even:bg-slate-50/70">
                <th className="border-b border-slate-100 p-4 text-sm font-semibold text-slate-600">{label}</th>
                {compareItems.map((product) => (
                  <td key={product._id || product.id} className="max-w-xs border-b border-l border-slate-100 p-4 text-sm leading-6 text-slate-700">
                    {getValue(product) || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-slate-400">Product details are shown as currently listed in the store. Availability and prices may change.</p>
    </main>
  );
}
