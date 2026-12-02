import { useState } from "react";
import { bulkImportProducts } from "../services/productService";

export default function BulkProductImporter({ onComplete }) {
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [result,setResult]=useState(null);

  async function handleImport() {
    const confirmed=window.confirm("Replace the current public catalogue with 30 electronics products (10 mobiles, 8 laptops and 12 gadgets)? Old products will be deactivated, not permanently deleted, preserving existing order history. Continue?");
    if(!confirmed) return;
    try {
      setLoading(true); setError(""); setResult(null);
      const response=await bulkImportProducts();
      setResult(response.data);
      if(onComplete) await onComplete();
    } catch(err) {
      setError(err.response?.data?.message||"Unable to replace catalogue. Check backend logs.");
    } finally { setLoading(false); }
  }

  return (
    <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
      <h2 className="text-xl font-bold text-slate-900">Replace Product Catalogue</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Replace the current catalogue with 30 India-market electronics products: 10 smartphones, 8 laptops and 12 gadgets. The importer searches Wikimedia Commons for matching photos and records available image attribution. Old products are deactivated only after the replacement catalogue saves.
      </p>
      <button type="button" onClick={handleImport} disabled={loading} className="mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
        {loading?"Replacing catalogue and finding photos...":"Replace with 30 Electronics Products"}
      </button>
      {loading&&<p className="mt-3 text-sm text-slate-600">Photo matching may take a few minutes. Keep this page open.</p>}
      {error&&<p className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}
      {result&&(
        <div className="mt-5 rounded-lg bg-white p-4">
          <h3 className="font-bold text-green-700">Catalogue replacement completed</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div><p className="text-2xl font-bold">{result.imported}</p><p className="text-xs text-slate-500">New catalogue products</p></div>
            <div><p className="text-2xl font-bold">{result.deactivated}</p><p className="text-xs text-slate-500">Old products deactivated</p></div>
            <div><p className="text-2xl font-bold">{result.withoutPhoto}</p><p className="text-xs text-slate-500">Products without matched photos</p></div>
          </div>
          {result.productsWithoutPhoto?.length>0&&<details className="mt-4"><summary className="cursor-pointer text-sm font-medium">Products still needing photos</summary><ul className="mt-2 list-inside list-disc text-sm text-amber-700">{result.productsWithoutPhoto.map(name=><li key={name}>{name}</li>)}</ul></details>}
        </div>
      )}
    </section>
  );
}
