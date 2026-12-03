import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useCompare } from "../context/useCompare";

function ComparePage() {
  const {
    compareProducts,
    removeFromCompare,
    clearCompare
  } = useCompare();

  function formatPrice(price) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
      return "Price unavailable";
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  }

  function getRating(product) {
    const rating =
      product.rating ??
      product.averageRating ??
      product.ratings?.average;

    return rating !== undefined && rating !== null
      ? `${rating} / 5`
      : "Not rated";
  }

  function getStock(product) {
    if (product.stock === undefined || product.stock === null) {
      return "Not available";
    }

    return Number(product.stock) > 0
      ? `${product.stock} available`
      : "Out of stock";
  }

  const rows = [
    {
      label: "Price",
      value: (product) => formatPrice(product.price)
    },
    {
      label: "Category",
      value: (product) => product.category || "Not specified"
    },
    {
      label: "Brand",
      value: (product) => product.brand || "Not specified"
    },
    {
      label: "Customer Rating",
      value: getRating
    },
    {
      label: "Availability",
      value: getStock
    },
    {
      label: "Description",
      value: (product) =>
        product.description || "No description available"
    }
  ];

  if (compareProducts.length === 0) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-4xl">
          ⇄
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Compare Products
        </h1>

        <p className="mt-3 max-w-md text-slate-500">
          You haven&apos;t selected any products to compare yet.
          Browse our products and select up to three products.
        </p>

        <Link
          to="/products"
          className="mt-7 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Explore Products
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Smart Shopping
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Product Comparison
          </h1>

          <p className="mt-2 text-slate-500">
            Compare features and choose the right product.
          </p>
        </div>

        <button
          type="button"
          onClick={clearCompare}
          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          Clear All
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[650px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50">
              <th className="w-40 border-b border-slate-200 p-4 text-sm font-bold text-slate-600">
                Product Details
              </th>

              {compareProducts.map((product) => {
                const id = product._id || product.id;

                return (
                  <th
                    key={id}
                    className="min-w-52 border-b border-l border-slate-200 p-5 align-top"
                  >
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeFromCompare(id)}
                        className="rounded-lg px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Remove ×
                      </button>
                    </div>

                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="mx-auto h-40 w-full object-contain"
                    />

                    <h2 className="mt-4 text-center font-bold text-slate-900">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-center text-xl font-bold text-indigo-600">
                      {formatPrice(product.price)}
                    </p>

                    <Link
                      to={`/products/${id}`}
                      className="mt-4 block rounded-lg bg-slate-900 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-slate-700"
                    >
                      View Product
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-slate-100 last:border-0"
              >
                <th className="bg-slate-50 p-4 text-sm font-semibold text-slate-700">
                  {row.label}
                </th>

                {compareProducts.map((product) => {
                  const id = product._id || product.id;

                  return (
                    <td
                      key={id}
                      className="border-l border-slate-100 p-4 text-sm leading-6 text-slate-600"
                    >
                      {row.value(product)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 text-center">
        <Link
          to="/products"
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}

export default ComparePage;