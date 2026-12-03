
import { useState } from "react";
import { bulkImportProducts } from "../services/productService";

export default function BulkProductImporter({ onComplete }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleImport() {
    const confirmed = window.confirm(
      "Import the 100 demo products into ShopGenius AI? Existing products with matching names will be skipped."
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await bulkImportProducts();

      setResult(response.data);

      if (onComplete) {
        await onComplete();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to import products. Check the backend logs."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
      <h2 className="text-xl font-bold text-slate-900">
        Bulk Product Importer
      </h2>

      <p className="mt-2 text-sm text-slate-600">
        Import 100 sample products with real Wikimedia photo
        candidates and available photographer attribution.
      </p>

      <button
        type="button"
        onClick={handleImport}
        disabled={loading}
        className="mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Importing products and searching photos..." : "Import 100 Products"}
      </button>

      {loading && (
        <p className="mt-3 text-sm text-slate-600">
          This may take a few minutes while the image searches run.
          Please keep this page open.
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 rounded-lg bg-white p-4">
          <h3 className="font-bold text-green-700">
            Import completed
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-bold">{result.imported}</p>
              <p className="text-xs text-slate-500">Imported</p>
            </div>

            <div>
              <p className="text-2xl font-bold">{result.skippedDuplicates}</p>
              <p className="text-xs text-slate-500">Duplicates skipped</p>
            </div>

            <div>
              <p className="text-2xl font-bold">{result.withoutPhoto}</p>
              <p className="text-xs text-slate-500">Without photos</p>
            </div>

            <div>
              <p className="text-2xl font-bold">{result.failed}</p>
              <p className="text-xs text-slate-500">Failed</p>
            </div>
          </div>

          {result.failedProducts?.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium">
                View products that failed
              </summary>
              <ul className="mt-2 list-inside list-disc text-sm text-red-600">
                {result.failedProducts.map((item, index) => (
                  <li key={index}>{item.name}: {item.reason}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}

