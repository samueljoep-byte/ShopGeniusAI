
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import ProductImage from "../components/ProductImage";

async function requestInventory(lowStockOnly, threshold) {
  const endpoint = lowStockOnly
    ? `/inventory/low-stock?threshold=${threshold}`
    : "/inventory";

  const response = await api.get(endpoint);

  return response.data.data || [];
}

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [threshold, setThreshold] = useState(10);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");

  // Fetch inventory for manual refresh and after stock updates.
  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await requestInventory(lowStockOnly, threshold);
      setProducts(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load inventory."
      );
    } finally {
      setLoading(false);
    }
  }, [lowStockOnly, threshold]);

  // Automatically fetch inventory when filters change.
  useEffect(() => {
    let cancelled = false;

    async function loadInventory() {
      try {
        setError("");

        const data = await requestInventory(lowStockOnly, threshold);

        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load inventory."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInventory();

    return () => {
      cancelled = true;
    };
  }, [lowStockOnly, threshold]);

  // Update product stock.
  const updateStock = async (productId, newStock) => {
    const stock = Number(newStock);

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Enter a valid non-negative whole number.");
      return;
    }

    try {
      setSavingId(productId);
      setError("");
      setMessage("");

      await api.patch(`/inventory/${productId}/stock`, { stock });

      setMessage("Stock updated successfully.");
      await fetchInventory();
    } catch (err) {
      setError(
        err.response?.data?.message || "Stock update failed."
      );
    } finally {
      setSavingId("");
    }
  };

  const lowStockCount = products.filter(
    (product) => Number(product.stock) <= threshold
  ).length;

  const totalUnits = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Inventory Management
            </h1>

            <p className="mt-1 text-gray-500">
              Monitor product stock and manage inventory.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchInventory}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
          >
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {message && (
          <div
            role="status"
            className="mb-4 rounded-lg bg-green-100 p-3 text-green-700"
          >
            {message}
          </div>
        )}

        {/* INVENTORY SUMMARY */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Products displayed
            </p>
            <p className="mt-2 text-3xl font-bold">
              {products.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Low-stock products
            </p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {lowStockCount}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Total units displayed
            </p>
            <p className="mt-2 text-3xl font-bold">
              {totalUnits}
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(event) => {
                setLoading(true);
                setLowStockOnly(event.target.checked);
              }}
            />

            <span className="text-sm font-medium">
              Show low-stock products only
            </span>
          </label>

          <label className="flex items-center gap-2 text-sm">
            Alert threshold:

            <input
              type="number"
              min="0"
              value={threshold}
              onChange={(event) => {
                const value = event.target.value;

                setLoading(true);
                setThreshold(
                  value === "" ? 0 : Math.max(0, Number(value))
                );
              }}
              className="w-20 rounded border p-2"
            />
          </label>
        </div>

        {/* INVENTORY TABLE */}
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          {loading ? (
            <p className="p-6 text-center">
              Loading inventory...
            </p>
          ) : products.length === 0 ? (
            <p className="p-6 text-center text-gray-500">
              No inventory products found.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Current Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update Stock</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-t">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          className="h-12 w-12 rounded object-cover"
                        />

                        <span className="font-medium">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      {product.category || "—"}
                    </td>

                    <td className="p-4 font-semibold">
                      {product.stock}
                    </td>

                    <td className="p-4">
                      {product.stock === 0 ? (
                        <span className="rounded bg-red-100 px-2 py-1 text-red-700">
                          Out of stock
                        </span>
                      ) : product.stock <= threshold ? (
                        <span className="rounded bg-orange-100 px-2 py-1 text-orange-700">
                          Low stock
                        </span>
                      ) : (
                        <span className="rounded bg-green-100 px-2 py-1 text-green-700">
                          In stock
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <StockEditor
                        key={`${product._id}-${product.stock}`}
                        product={product}
                        saving={savingId === product._id}
                        onSave={updateStock}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function StockEditor({ product, saving, onSave }) {
  const [stock, setStock] = useState(String(product.stock));

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min="0"
        value={stock}
        onChange={(event) => setStock(event.target.value)}
        className="w-20 rounded border p-2"
        aria-label={`Stock quantity for ${product.name}`}
      />

      <button
        type="button"
        disabled={saving}
        onClick={() => onSave(product._id, stock)}
        className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}

