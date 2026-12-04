import { useState } from "react";
import {
  bulkImportProducts,
  repairProductImages,
  syncCatalogueSpecifications
} from "../services/productService";

export default function BulkProductImporter({ onComplete }) {
  const [loading, setLoading] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [syncingSpecs, setSyncingSpecs] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [repairResult, setRepairResult] = useState(null);
  const [specResult, setSpecResult] = useState(null);

  async function handleSyncSpecs() {
    const confirmed = window.confirm(
      "Update only verified technical specifications and official product images for matching existing products? Prices, stock, products and orders will remain unchanged."
    );
    if (!confirmed) return;
    try {
      setSyncingSpecs(true);
      setError("");
      setSpecResult(null);
      const response = await syncCatalogueSpecifications();
      setSpecResult(response.data);
      if (onComplete) await onComplete();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sync product specifications.");
    } finally {
      setSyncingSpecs(false);
    }
  }

  async function handleImport() {
    const confirmed = window.confirm(
      "Replace the current public catalogue with 30 electronics products? Old products will be deactivated, not permanently deleted. Continue?"
    );
    if (!confirmed) return;
    try {
      setLoading(true);
      setError("");
      setResult(null);
      const response = await bulkImportProducts();
      setResult(response.data);
      if (onComplete) await onComplete();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to replace catalogue. Check backend logs.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRepair() {
    const confirmed = window.confirm(
      "Search for close product-model photo matches and update only product images. Products, prices, stock and orders will not be changed. Products without a reliable match will keep the clean white placeholder. Continue?"
    );
    if (!confirmed) return;
    try {
      setRepairing(true);
      setError("");
      setRepairResult(null);
      const response = await repairProductImages({ limit: 30, page: 1 });
      setRepairResult(response);
      if (onComplete) await onComplete();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to repair product photos. Check backend logs.");
    } finally {
      setRepairing(false);
    }
  }

  const updatedCount = repairResult?.results?.filter((item) => item.status === "updated").length || 0;
  const skippedCount = repairResult?.results?.filter((item) => item.status === "skipped").length || 0;

  return (
    <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
      <h2 className="text-xl font-bold text-slate-900">Product Photos & Specifications</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Add verified technical details and manufacturer images to existing catalogue records without replacing your products or changing prices and stock.
      </p>

      <button
        type="button"
        onClick={handleSyncSpecs}
        disabled={syncingSpecs || repairing || loading}
        className="mt-5 mr-3 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {syncingSpecs ? "Updating specifications..." : "Update Product Specifications"}
      </button>

      {specResult && (
        <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-700">
          {specResult.updated} existing products updated with verified specifications/image metadata. Prices, stock and orders unchanged.
        </p>
      )}

      <button
        type="button"
        onClick={handleRepair}
        disabled={repairing || loading || syncingSpecs}
        className="mt-5 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {repairing ? "Searching and updating photos..." : "Find & Update Product Photos"}
      </button>

      {repairing && <p className="mt-3 text-sm text-slate-600">Searching up to 30 products. Please keep this page open.</p>}

      {repairResult && (
        <div className="mt-4 rounded-lg bg-white p-4">
          <p className="font-semibold text-slate-900">Photo search completed</p>
          <p className="mt-2 text-sm text-slate-600">
            {updatedCount} photos updated · {skippedCount} products kept their clean product illustration.
          </p>
          {repairResult.results?.filter((item) => item.status !== "updated").length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium text-slate-700">Products needing a verified photo</summary>
              <ul className="mt-2 list-inside list-disc text-sm text-slate-600">
                {repairResult.results.filter((item) => item.status !== "updated").map((item) => (
                  <li key={String(item.productId)}>{item.name}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <div className="my-6 border-t border-indigo-200" />
      <h3 className="font-semibold text-slate-900">Replace Product Catalogue</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        This separate action replaces the catalogue with 30 India-market electronics products. Old products are deactivated, not permanently deleted, preserving existing order history. Do not use this for a photo or specification update.
      </p>
      <button
        type="button"
        onClick={handleImport}
        disabled={loading || repairing || syncingSpecs}
        className="mt-4 rounded-lg bg-slate-700 px-6 py-3 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Replacing catalogue..." : "Replace with 30 Electronics Products"}
      </button>

      {error && <p className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}

      {result && (
        <div className="mt-5 rounded-lg bg-white p-4">
          <h3 className="font-bold text-green-700">Catalogue replacement completed</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div><p className="text-2xl font-bold">{result.imported}</p><p className="text-xs text-slate-500">New catalogue products</p></div>
            <div><p className="text-2xl font-bold">{result.deactivated}</p><p className="text-xs text-slate-500">Old products deactivated</p></div>
            <div><p className="text-2xl font-bold">{result.withoutPhoto}</p><p className="text-xs text-slate-500">Without matched photos</p></div>
          </div>
        </div>
      )}
    </section>
  );
}

